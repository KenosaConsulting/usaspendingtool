import type { ThematicPipeline } from './types';

/**
 * Mock data for testing ThematicPipelineView and ResultsTable components
 * Usage: import { mockPipelineData } from './mockData'
 */
export const mockPipelineData: ThematicPipeline = {
  analysisStatus: 'success',
  themes: [
    {
      themeTitle: 'Cybersecurity & Zero Trust Architecture',
      themeSummary:
        'A strong cluster of opportunities focused on implementing zero-trust security frameworks, cloud security solutions, and comprehensive cybersecurity services for federal agencies.',
      winThemes: [
        'Proven expertise in zero-trust architecture implementation',
        'Strong cloud security credentials and FedRAMP compliance',
        'Track record of securing critical infrastructure',
        'Comprehensive threat detection and response capabilities',
      ],
      totalValueMin: 45.2,
      totalValueMax: 178.5,
      opportunityCount: 4,
      avgMatchScore: 87.5,
      opportunities: [
        {
          opportunity_id: 'DHS-2024-001',
          title: 'Zero Trust Security Implementation for DHS Networks',
          original_title: 'Department of Homeland Security Zero Trust Architecture Implementation',
          ai_description:
            'Implementation of zero-trust security architecture across DHS enterprise networks, including identity management, micro-segmentation, and continuous monitoring.',
          agency: 'Department of Homeland Security',
          naics: '541512 - Computer Systems Design Services',
          value_display: '$12M - $45M',
          value_min: 12,
          value_max: 45,
          solicitation_date: '2024-12-15',
          match_score: 92.5,
          match_tier: 'A',
          matchReasoning:
            'Excellent alignment with contractor capabilities in zero-trust architecture, cloud security, and federal compliance. Strong NAICS match and appropriate contract size.',
          strengths: [
            'Direct expertise in zero-trust implementation',
            'Existing FedRAMP authorization',
            'Prior work with DHS components',
            'Team holds required security clearances',
          ],
          weaknesses: [
            'May need to partner for 24/7 SOC operations',
            'Limited experience with legacy system migration',
          ],
          is_ai_enhanced: true,
          entity_overlap_score: 0.85,
        },
        {
          opportunity_id: 'DOD-2024-456',
          title: 'Cloud Security Operations Center for Air Force',
          original_title: 'USAF Cloud-Based Security Operations and Monitoring',
          ai_description:
            'Design, build, and operate a cloud-native security operations center for Air Force cloud environments, including SIEM, threat intelligence, and incident response.',
          agency: 'Department of Defense',
          naics: '541512 - Computer Systems Design Services',
          value_display: '$8M - $32M',
          value_min: 8,
          value_max: 32,
          solicitation_date: '2024-11-30',
          match_score: 88.0,
          match_tier: 'A',
          matchReasoning:
            'Strong match for cloud security operations and SIEM capabilities. Contractor has relevant DoD experience and appropriate clearances.',
          strengths: [
            'Proven SOC design and operations',
            'AWS and Azure security expertise',
            'DoD IL5 authorization',
            'Strong incident response capabilities',
          ],
          weaknesses: [
            'Contract value near upper limit of past performance',
            'May require additional staff for 24/7 coverage',
          ],
          is_ai_enhanced: true,
          entity_overlap_score: 0.82,
        },
        {
          opportunity_id: 'GSA-2024-789',
          title: 'Enterprise Security Assessment Services',
          original_title: 'GSA Enterprise-Wide Cybersecurity Risk Assessment and Compliance',
          ai_description:
            'Comprehensive security assessments, penetration testing, and compliance validation across GSA enterprise systems and cloud environments.',
          agency: 'General Services Administration',
          naics: '541512 - Computer Systems Design Services',
          value_display: '$15M - $60M',
          value_min: 15,
          value_max: 60,
          solicitation_date: '2024-12-01',
          match_score: 85.5,
          match_tier: 'B',
          matchReasoning:
            'Good match for security assessment and compliance expertise. Contractor has relevant certifications and past performance.',
          strengths: [
            'Comprehensive penetration testing capabilities',
            'FedRAMP assessment experience',
            'CISA and GIAC certified team members',
            'Automated compliance tooling',
          ],
          weaknesses: [
            'Limited GSA-specific experience',
            'May need to expand testing team',
            'Cloud assessment capabilities need strengthening',
          ],
          is_ai_enhanced: true,
          entity_overlap_score: 0.78,
        },
        {
          opportunity_id: 'VA-2024-234',
          title: 'Healthcare Data Security and HIPAA Compliance',
          original_title: 'VA Medical Records Security Enhancement and Compliance Program',
          ai_description:
            'Security enhancement for VA electronic health records systems, including HIPAA compliance, data encryption, and access controls.',
          agency: 'Department of Veterans Affairs',
          naics: '541519 - Other Computer Related Services',
          value_display: '$10M - $41.5M',
          value_min: 10,
          value_max: 41.5,
          solicitation_date: '2025-01-15',
          match_score: 84.0,
          match_tier: 'B',
          matchReasoning:
            'Solid match for healthcare security and compliance. Contractor has healthcare experience but NAICS is secondary focus.',
          strengths: [
            'HIPAA compliance expertise',
            'Healthcare data security experience',
            'VA facility clearances',
            'Patient data privacy specialization',
          ],
          weaknesses: [
            'Secondary NAICS code (541519 vs 541512)',
            'Limited VA enterprise-wide experience',
            'EHR integration experience could be stronger',
          ],
          is_ai_enhanced: true,
          entity_overlap_score: 0.75,
        },
      ],
    },
    {
      themeTitle: 'Cloud Infrastructure Modernization',
      themeSummary:
        'Opportunities centered on migrating legacy systems to cloud platforms, implementing infrastructure-as-code, and DevSecOps pipelines for federal agencies.',
      winThemes: [
        'Multi-cloud expertise (AWS, Azure, GCP)',
        'Strong DevSecOps and CI/CD capabilities',
        'Infrastructure-as-code automation',
        'Legacy system migration experience',
      ],
      totalValueMin: 28.5,
      totalValueMax: 95.0,
      opportunityCount: 3,
      avgMatchScore: 79.3,
      opportunities: [
        {
          opportunity_id: 'DOE-2024-567',
          title: 'Scientific Computing Infrastructure Modernization',
          original_title: 'Department of Energy Lab Computing Systems Cloud Migration',
          ai_description:
            'Migration of DOE laboratory computing systems to hybrid cloud infrastructure, including HPC workloads and research data management.',
          agency: 'Department of Energy',
          naics: '541512 - Computer Systems Design Services',
          value_display: '$18M - $55M',
          value_min: 18,
          value_max: 55,
          solicitation_date: '2024-12-20',
          match_score: 82.0,
          match_tier: 'B',
          matchReasoning:
            'Good technical fit for cloud migration and infrastructure automation. Some gaps in HPC-specific experience.',
          strengths: [
            'Strong AWS and Azure cloud expertise',
            'Terraform and infrastructure-as-code skills',
            'Data migration experience',
            'Security clearances for DOE facilities',
          ],
          weaknesses: [
            'Limited high-performance computing (HPC) experience',
            'Scientific computing workflows less familiar',
            'May need partnerships for specialized workloads',
          ],
          is_ai_enhanced: true,
          entity_overlap_score: 0.72,
        },
        {
          opportunity_id: 'NASA-2024-890',
          title: 'Mission Systems DevSecOps Pipeline',
          original_title: 'NASA Mission Operations DevSecOps and Continuous Integration',
          ai_description:
            'Implementation of DevSecOps pipeline for NASA mission-critical applications, including automated testing, security scanning, and deployment.',
          agency: 'National Aeronautics and Space Administration',
          naics: '541511 - Custom Computer Programming Services',
          value_display: '$6.5M - $22M',
          value_min: 6.5,
          value_max: 22,
          solicitation_date: '2025-01-10',
          match_score: 80.0,
          match_tier: 'B',
          matchReasoning:
            'Strong DevSecOps capabilities align well. NAICS is adjacent to primary code. Contract size appropriate.',
          strengths: [
            'Proven DevSecOps pipeline implementations',
            'Jenkins, GitLab, and GitHub Actions expertise',
            'Container orchestration (Kubernetes)',
            'Security automation and scanning tools',
          ],
          weaknesses: [
            'No direct NASA experience',
            'Mission-critical systems experience limited',
            'NAICS 541511 vs preferred 541512',
          ],
          is_ai_enhanced: true,
          entity_overlap_score: 0.70,
        },
        {
          opportunity_id: 'DOC-2024-345',
          title: 'Census Bureau Cloud Data Platform',
          original_title: 'Commerce Department Census Data Management Cloud Platform',
          ai_description:
            'Design and implementation of cloud-based data platform for Census Bureau, including data lakes, analytics, and public API services.',
          agency: 'Department of Commerce',
          naics: '541512 - Computer Systems Design Services',
          value_display: '$4M - $18M',
          value_min: 4,
          value_max: 18,
          solicitation_date: '2024-11-25',
          match_score: 76.0,
          match_tier: 'C',
          matchReasoning:
            'Moderate match. Cloud platform skills align but big data and analytics experience could be stronger.',
          strengths: [
            'Cloud platform design experience',
            'API development and management',
            'Data security and access controls',
            'FedRAMP compliant solutions',
          ],
          weaknesses: [
            'Limited big data analytics experience',
            'No Census Bureau familiarity',
            'Data lake architecture less mature',
            'Public-facing API scalability questions',
          ],
          is_ai_enhanced: true,
          entity_overlap_score: 0.68,
        },
      ],
    },
  ],
};

/**
 * Mock data for testing fallback scenario (no themes identified)
 */
export const mockFallbackData: ThematicPipeline = {
  analysisStatus: 'fallback',
  themes: [],
  ungroupedOpportunities: [
    {
      opportunity_id: 'MISC-2024-001',
      title: 'General IT Support Services',
      original_title: 'General IT Support and Helpdesk Services',
      ai_description: 'Provision of IT helpdesk and end-user support services.',
      agency: 'Various Agencies',
      naics: '541519 - Other Computer Related Services',
      value_display: '$2M - $8M',
      value_min: 2,
      value_max: 8,
      solicitation_date: '2024-12-01',
      match_score: 65.0,
      match_tier: 'C',
      matchReasoning: 'Basic match for general IT capabilities.',
      strengths: ['General IT support experience', 'Service desk operations'],
      weaknesses: ['Not aligned with core capabilities', 'Lower margin services'],
      is_ai_enhanced: false,
      entity_overlap_score: null,
    },
  ],
};

/**
 * Mock data for testing no results scenario
 */
export const mockNoResultsData: ThematicPipeline = {
  analysisStatus: 'fallback',
  themes: [],
  message: 'No opportunities found matching the contractor profile.',
};
