// Typed, validated access to the generated settings reference (written by the plugin repo's sync workflow).
import fs from 'node:fs';
import path from 'node:path';

export interface SettingProperty {
  name: string;
  type: string;
  default: string;
  description: string;
  premium?: string;
  values?: string[];
}

export interface SettingsFile {
  id: string;
  name: string;
  location: string;
  xml: string;
}

export interface SettingsSection {
  id: string;
  title: string;
  file: string;
  component: string;
  properties: SettingProperty[];
}

export interface SettingsReference {
  pluginVersion: string;
  files: SettingsFile[];
  sections: SettingsSection[];
}

// Fails the build on a malformed sync so a bad generated file never reaches the site.
export function validate(data: SettingsReference): SettingsReference {
  const errors: string[] = [];
  const fileIds = new Set((data.files ?? []).map((file) => file.id));

  if (!data.pluginVersion) {
    errors.push('missing pluginVersion');
  }
  if (fileIds.size === 0) {
    errors.push('no files');
  }

  for (const section of data.sections ?? []) {
    if (!fileIds.has(section.file)) {
      errors.push(`section ${section.id} references unknown file ${section.file}`);
    }
    for (const property of section.properties) {
      if (!property.name || !property.type || property.default === undefined) {
        errors.push(`${section.id}.${property.name ?? '?'} is missing name, type or default`);
      }
      if (!property.description) {
        errors.push(`${section.id}.${property.name} has no description`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`settings-reference.json is invalid:\n${errors.join('\n')}`);
  }

  return data;
}

export function loadSettingsReference(): SettingsReference {
  const file = path.resolve(process.cwd(), 'src/data/settings/settings-reference.json');

  return validate(JSON.parse(fs.readFileSync(file, 'utf8')) as SettingsReference);
}
