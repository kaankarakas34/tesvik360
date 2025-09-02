const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createTestUser() {
  try {
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    const user = await prisma.user.upsert({
      where: { email: 'company@test.com' },
      update: { 
        password: hashedPassword,
        isActive: true,
        isApproved: true
      },
      create: {
        email: 'company@test.com',
        password: hashedPassword,
        firstName: 'Test',
        lastName: 'Company',
        role: 'COMPANY',
        isActive: true,
        isApproved: true
      }
    });
    
    console.log('Test user created/updated:', user.email);
    console.log('Password: 123456');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUser();