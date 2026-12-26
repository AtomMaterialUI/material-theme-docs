// Companies strip data, read from src/data/companies.yml at build time.
import { readData } from './load';

export interface Company {
  name: string;
  logo?: string;
}

export interface CompaniesData {
  enabled: boolean;
  heading: string;
  companies: Company[];
}

export const companiesData = readData<CompaniesData>('companies.yml');
