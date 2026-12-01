import { Language } from '../types/prd';

export interface PRDSectionDefinition {
  number: number;
  key: string;
  titleEn: string;
  titleId: string;
  group: 'strategy' | 'engineering' | 'delivery';
}

export const PRD_SECTION_DEFINITIONS: PRDSectionDefinition[] = [
  { number: 1, key: 'executive_summary', titleEn: 'Executive Summary', titleId: 'Ringkasan Eksekutif', group: 'strategy' },
  { number: 2, key: 'product_overview', titleEn: 'Product Overview', titleId: 'Gambaran Umum Produk', group: 'strategy' },
  { number: 3, key: 'problem_statement', titleEn: 'Problem Statement', titleId: 'Pernyataan Masalah', group: 'strategy' },
  { number: 4, key: 'vision_goals', titleEn: 'Product Vision and Goals', titleId: 'Visi dan Tujuan Produk', group: 'strategy' },
  { number: 5, key: 'target_audience', titleEn: 'Target Audience and User Personas', titleId: 'Target Audiens dan Persona Pengguna', group: 'strategy' },
  { number: 6, key: 'user_journey', titleEn: 'User Journey', titleId: 'Alur Perjalanan Pengguna (User Journey)', group: 'strategy' },
  { number: 7, key: 'functional_requirements', titleEn: 'Functional Requirements', titleId: 'Kebutuhan Fungsional', group: 'strategy' },
  { number: 8, key: 'non_functional_requirements', titleEn: 'Non-Functional Requirements', titleId: 'Kebutuhan Non-Fungsional', group: 'strategy' },
  { number: 9, key: 'feature_specifications', titleEn: 'Feature Specifications', titleId: 'Spesifikasi Fitur', group: 'strategy' },
  { number: 10, key: 'user_stories', titleEn: 'User Stories', titleId: 'User Stories', group: 'engineering' },
  { number: 11, key: 'use_cases', titleEn: 'Use Cases', titleId: 'Use Cases', group: 'engineering' },
  { number: 12, key: 'acceptance_criteria', titleEn: 'Acceptance Criteria', titleId: 'Kriteria Penerimaan (Acceptance Criteria)', group: 'engineering' },
  { number: 13, key: 'ui_ux_requirements', titleEn: 'UI/UX Requirements', titleId: 'Kebutuhan UI/UX', group: 'engineering' },
  { number: 14, key: 'system_architecture', titleEn: 'System Architecture', titleId: 'Arsitektur Sistem', group: 'engineering' },
  { number: 15, key: 'tech_stack', titleEn: 'Technology Stack Recommendations', titleId: 'Rekomendasi Tech Stack', group: 'engineering' },
  { number: 16, key: 'database_schema', titleEn: 'Database Schema', titleId: 'Skema Database', group: 'engineering' },
  { number: 17, key: 'api_specifications', titleEn: 'API Specifications', titleId: 'Spesifikasi API', group: 'engineering' },
  { number: 18, key: 'security_requirements', titleEn: 'Security Requirements', titleId: 'Kebutuhan Keamanan', group: 'delivery' },
  { number: 19, key: 'integration_requirements', titleEn: 'Integration Requirements', titleId: 'Kebutuhan Integrasi', group: 'delivery' },
  { number: 20, key: 'mvp_scope', titleEn: 'MVP Scope', titleId: 'Ruang Lingkup MVP', group: 'delivery' },
  { number: 21, key: 'development_roadmap', titleEn: 'Development Roadmap', titleId: 'Roadmap Pengembangan', group: 'delivery' },
  { number: 22, key: 'testing_strategy', titleEn: 'Testing Strategy', titleId: 'Strategi Pengujian (Testing)', group: 'delivery' },
  { number: 23, key: 'deployment_strategy', titleEn: 'Deployment Strategy', titleId: 'Strategi Deployment', group: 'delivery' },
  { number: 24, key: 'risks_mitigation', titleEn: 'Risks and Mitigation', titleId: 'Risiko dan Mitigasi', group: 'delivery' },
  { number: 25, key: 'success_metrics', titleEn: 'Success Metrics and KPIs', titleId: 'Metrik Keberhasilan dan KPI', group: 'delivery' },
];

export function getSectionTitle(def: PRDSectionDefinition, language: Language): string {
  return language === 'id' ? def.titleId : def.titleEn;
}
