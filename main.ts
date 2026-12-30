import { Plugin, TFile, Notice, MarkdownView, normalizePath, moment } from 'obsidian';
import { DailyNotesButBetterSettings, DEFAULT_SETTINGS } from './types';
import { DailyNotesButBetterSettingTab } from './settings';
import { CalendarView, VIEW_TYPE_CALENDAR } from './calendar';
import { parseLogHeader } from './date-utils';

export default class DailyNotesButBetterPlugin extends Plugin {
    settings!: DailyNotesButBetterSettings;

    async onload() {
        await this.loadSettings();

        this.registerView(VIEW_TYPE_CALENDAR, (leaf) => new CalendarView(leaf, this));

        this.addRibbonIcon('calendar-days', 'Open daily notes but better', () => {
            void this.activateView();
        });

        this.addCommand({
            id: 'open',
            name: 'Open calendar view',
            callback: () => { void this.activateView(); }
        });

        this.addSettingTab(new DailyNotesButBetterSettingTab(this.app, this));
    }

    async activateView() {
        this.app.workspace.detachLeavesOfType(VIEW_TYPE_CALENDAR);
        const leaf = this.app.workspace.getRightLeaf(false);
        if (leaf) {
            await leaf.setViewState({ type: VIEW_TYPE_CALENDAR, active: true });
            const calendarLeaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_CALENDAR);
            if (calendarLeaves.length > 0) {
                void this.app.workspace.revealLeaf(calendarLeaves[0]);
            }
        }
    }

    onunload() {
    }

    async loadSettings() {
        const loadedData = (await this.loadData()) as unknown;
        this.settings = { ...DEFAULT_SETTINGS, ...(loadedData as Partial<DailyNotesButBetterSettings>) };
    }

    async saveSettings() {
        await this.saveData(this.settings);
        // Refresh calendar view if settings change
        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_CALENDAR);
        if (leaves.length > 0) {
            const view = leaves[0].view;
            if (view instanceof CalendarView) {
                await view.refreshExistingDates();
                view.renderCalendar();
            }
        }
    }

    async handleDateClick(dateObj: moment.Moment) {
        if (this.settings.logMode === 'single') {
            await this.handleSingleFileMode(dateObj);
        } else {
            await this.handleMultiFileMode(dateObj);
        }
    }

    /** The template's text, or nothing. The path works with or without ".md", and a wrong one says so. */
    async readTemplate(): Promise<string> {
        const templatePath = this.settings.multiModeTemplate;
        if (!templatePath) return "";
        const path = normalizePath(templatePath);
        for (const candidate of [path, `${path}.md`]) {
            const tplFile = this.app.vault.getAbstractFileByPath(candidate);
            if (tplFile instanceof TFile) return this.app.vault.read(tplFile);
        }
        new Notice(`Template file not found: ${path}. Adding the day without it.`);
        return "";
    }

    /** Creates the folders a path needs, one level at a time. The date format can hold folders too. */
    async createParents(path: string) {
        const parts = path.split('/').slice(0, -1);
        for (let i = 1; i <= parts.length; i++) {
            const folder = parts.slice(0, i).join('/');
            if (!this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder);
        }
    }

    async handleMultiFileMode(dateObj: moment.Moment) {
        const folderPath = this.settings.multiModeFolder;
        const fileName = dateObj.format(this.settings.multiModeFormat) + ".md";
        const fullPath = normalizePath(`${folderPath}/${fileName}`);

        let file = this.app.vault.getAbstractFileByPath(fullPath);

        if (file instanceof TFile) {
            const leaf = this.app.workspace.getLeaf(false);
            await leaf.openFile(file);
        } else {
            const content = await this.readTemplate();

            try {
                await this.createParents(fullPath);

                const newFile = await this.app.vault.create(fullPath, content);
                const leaf = this.app.workspace.getLeaf(false);
                await leaf.openFile(newFile);

                if (leaf.view instanceof MarkdownView) {
                    const editor = leaf.view.editor;
                    const lastLine = editor.lineCount() - 1;
                    editor.setCursor({ line: lastLine, ch: editor.getLine(lastLine).length });
                    editor.focus();
                }
            } catch (e) {
                const errorMessage = e instanceof Error ? e.message : String(e);
                new Notice("Error creating daily note: " + errorMessage);
            }
        }
    }

    async handleSingleFileMode(dateObj: moment.Moment) {
        const filePath = normalizePath(this.settings.targetFilePath);
        const abstractFile = this.app.vault.getAbstractFileByPath(filePath);

        if (!abstractFile || !(abstractFile instanceof TFile)) {
            new Notice(`Target master file not found: ${filePath}`);
            return;
        }

        const targetFile = abstractFile;
        const fileContent = await this.app.vault.read(targetFile);

        // Explicit format we use for tracking dots
        const dateStr = dateObj.format('YYYY-MM-DD');

        // Header we actually inject
        const fullHeaderString = dateObj.format(this.settings.dateFormat);
        const expectedHeaderStr = `## ${fullHeaderString}`;

        const lines = fileContent.split('\n');
        let targetObjLine = -1;

        for (let i = 0; i < lines.length; i++) {
            if (parseLogHeader(lines[i], this.settings.dateFormat) === dateStr) {
                targetObjLine = i;
                break;
            }
        }

        if (targetObjLine !== -1) {
            await this.navigateToFileAndLine(targetFile, targetObjLine);
        } else {
            let insertLine = -1;
            const dateVal = dateObj.valueOf();

            for (let i = 0; i < lines.length; i++) {
                const headerDate = parseLogHeader(lines[i], this.settings.dateFormat);
                if (headerDate) {
                    if (window.moment(headerDate, 'YYYY-MM-DD').valueOf() < dateVal) {
                        insertLine = i;
                        break;
                    }
                }
            }

            let newLines = [...lines];

            const templateContent = await this.readTemplate();

            // Markdown turns text directly above "---" into a heading, so keep a blank line between them.
            const gap = templateContent.endsWith('\n') ? [] : [''];
            const injectionBlock = ['', expectedHeaderStr, templateContent, ...gap, '---', ''];

            // Older than every day in the log, or the first one: goes at the end.
            if (insertLine === -1) insertLine = lines.length;
            newLines.splice(insertLine, 0, ...injectionBlock);
            targetObjLine = insertLine + 1;

            const newContent = newLines.join('\n');
            await this.app.vault.modify(targetFile, newContent);
            await this.navigateToFileAndLine(targetFile, targetObjLine);
        }
    }

    async navigateToFileAndLine(file: TFile, lineNum: number) {
        const leaf = this.app.workspace.getLeaf(false);
        await leaf.openFile(file);

        if (leaf.view instanceof MarkdownView) {
            const editor = leaf.view.editor;
            editor.setCursor({ line: lineNum, ch: 0 });
            editor.focus();
            leaf.view.currentMode.applyScroll(lineNum);
        }
    }
}
