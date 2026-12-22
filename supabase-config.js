/* HAIRMA Central Data Provider Configuration
 * IMPORTANT: Never place a Supabase service_role secret key in frontend code!
 * Only the public anon key is used in client apps together with PostgreSQL Row-Level Security (RLS).
 */
window.HAIRMA_DATA_CONFIG = {
  mode: 'local_demo',
  supabaseUrl: '',
  supabaseAnonKey: '',
  tables: {
    siteConfig: 'hairma_site_config',
    products: 'hairma_products',
    questions: 'hairma_assessment_questions',
    medicalSupervision: 'hairma_medical_supervision',
    marketing: 'hairma_marketing',
    shippingZones: 'hairma_shipping_zones',
    orders: 'hairma_orders',
    customers: 'hairma_customers',
    auditLog: 'hairma_audit_log'
  }
}; 