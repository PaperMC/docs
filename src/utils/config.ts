import { parse } from "yaml";

// the config data format, as written by Paper's --export-config-docs option, and used for the hand-written files too

export type CalloutSeverity = "default" | "warning" | "danger";

export type Value = string | Value[] | { [key: string]: Value };

export interface Setting {
  comment?: string; // Markdown
  callout?: CalloutSeverity; // always shows the comment, instead of only on click
  default?: Value; // for settings
  vanilla?: Value; // the value for Vanilla behavior, if it differs from the default
  children?: Settings; // for sections
}

export type Settings = { [key: string]: Setting };

interface ConfigFile {
  "schema-version"?: string; // only in generated files
  settings: Settings;
}

const SCHEMA_VERSION = "1";

// parses a config data file
export const parseConfig = (text: string): Settings => {
  // the failsafe schema keeps every value as written, like 10.0 instead of 10
  const file = parse(text, { schema: "failsafe" }) as ConfigFile;
  const version = file["schema-version"];
  if (version !== undefined && version !== SCHEMA_VERSION) {
    throw new Error(`Unsupported config data schema version ${version}, expected ${SCHEMA_VERSION}`);
  }

  return file.settings;
};

// keeps only the settings with a Vanilla value, showing it in place of the default
export const filterVanilla = (settings: Settings): Settings => {
  const result: Settings = {};
  for (const [key, setting] of Object.entries(settings)) {
    if (setting.children) {
      const children = filterVanilla(setting.children);
      if (Object.keys(children).length > 0) {
        result[key] = { ...setting, children };
      }
    } else if (setting.vanilla !== undefined) {
      result[key] = { ...setting, default: setting.vanilla };
    }
  }

  return result;
};
