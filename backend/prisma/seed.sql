-- Test kullanıcıları ve şirketleri oluşturmak için SQL script

-- Test kullanıcıları ekle (Şifre: 123456)
INSERT INTO users (id, email, password, role, "firstName", "lastName", phone, "isActive", "isApproved", "createdAt", "updatedAt") VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin@test.com', '$2a$10$eUH4LKJWd9CeEz9GjtJHdelPzV2eRRgZUjJ68HSbDBThhdlBV3Dta', 'ADMIN', 'Admin', 'User', '+90 555 123 45 67', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'company@test.com', '$2a$10$eUH4LKJWd9CeEz9GjtJHdelPzV2eRRgZUjJ68HSbDBThhdlBV3Dta', 'COMPANY', 'Şirket', 'Kullanıcısı', '+90 555 987 65 43', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'consultant@test.com', '$2a$10$eUH4LKJWd9CeEz9GjtJHdelPzV2eRRgZUjJ68HSbDBThhdlBV3Dta', 'CONSULTANT', 'Danışman', 'Test', '+90 555 111 22 33', true, true, NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'demo@test.com', '$2a$10$eUH4LKJWd9CeEz9GjtJHdelPzV2eRRgZUjJ68HSbDBThhdlBV3Dta', 'COMPANY', 'Demo', 'Kullanıcı', '+90 555 444 55 66', true, true, NOW(), NOW());

-- Test şirketleri ekle
INSERT INTO companies (id, "userId", "companyName", "taxNumber", address, sector, "employeeCount", "isApproved", "createdAt", "updatedAt") VALUES
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'Test Şirketi A.Ş.', '1234567890', 'İstanbul, Türkiye', 'Teknoloji', 50, true, NOW(), NOW()),
('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440004', 'Demo İnşaat Ltd.', '0987654321', 'Ankara, Türkiye', 'İnşaat', 25, true, NOW(), NOW());

-- Test danışman bilgileri ekle
INSERT INTO consultants (id, "userId", email, experience, specialization, "hourlyRate", bio, "isApproved", "isVerified", "isActive", "createdAt", "updatedAt") VALUES
('770e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440003', 'consultant@test.com', 5, ARRAY['Teşvik Danışmanlığı', 'KOBİ Destekleri'], 150.00, 'Deneyimli teşvik danışmanı', true, true, true, NOW(), NOW());

-- Test kredi kayıtları ekle
INSERT INTO credits (id, "userId", "companyId", amount, type, description, "createdAt", "updatedAt") VALUES
('880e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 1000, 'PURCHASED', 'İlk kredi paketi', NOW(), NOW()),
('880e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440002', 250, 'PURCHASED', 'Başlangıç paketi', NOW(), NOW());

-- Test teşvik türleri ekle
INSERT INTO incentive_types (id, name, description, requirements, "maxAmount", "isActive", "createdAt", "updatedAt") VALUES
('990e8400-e29b-41d4-a716-446655440001', 'KOBİ Teknoloji Geliştirme Desteği', 'Küçük ve orta büyüklükteki işletmelerin teknoloji geliştirme projelerine destek', ARRAY['KOBİ statüsü', 'Teknoloji projesi', 'İstihdam artışı'], 500000.00, true, NOW(), NOW()),
('990e8400-e29b-41d4-a716-446655440002', 'İstihdam Teşvik Desteği', 'Yeni istihdam oluşturan işletmelere verilen destek', ARRAY['Yeni istihdam', 'SGK bildirimi', 'Asgari ücret'], 100000.00, true, NOW(), NOW()),
('990e8400-e29b-41d4-a716-446655440003', 'Ar-Ge Proje Desteği', 'Araştırma ve geliştirme projelerine verilen destek', ARRAY['Ar-Ge projesi', 'Üniversite işbirliği', 'Patent başvurusu'], 1000000.00, true, NOW(), NOW());

COMMIT;