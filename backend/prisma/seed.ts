import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  // Create roles
  const superadminRole = await prisma.role.upsert({
    where: { name: 'superadmin' },
    update: {},
    create: { name: 'superadmin', permissions: JSON.stringify(['ALL']) },
  })
  
  const cfoRole = await prisma.role.upsert({
    where: { name: 'cfo' },
    update: {},
    create: { name: 'cfo', permissions: JSON.stringify(['VIEW_LEDGER', 'APPROVE_PAYROLL']) },
  })
  
  const directorRole = await prisma.role.upsert({
    where: { name: 'director' },
    update: {},
    create: { name: 'director', permissions: JSON.stringify(['VIEW_DEPT_LEDGER']) },
  })

  const employeeRole = await prisma.role.upsert({
    where: { name: 'employee' },
    update: {},
    create: { name: 'employee', permissions: JSON.stringify(['VIEW_SELF']) },
  })

  // Create users
  const passwordHash = await bcrypt.hash('password123', 10)

  const users = [
    { empId: 'AL-001', name: 'Alexander Sterling', email: 'alex@aetherlynx.com', department: 'Executive', roleId: superadminRole.id },
    { empId: 'AL-002', name: 'Marcus Chen', email: 'marcus@aetherlynx.com', department: 'Executive', roleId: directorRole.id },
    { empId: 'AL-003', name: 'Sarah Jenkins', email: 'sarah@aetherlynx.com', department: 'HR', roleId: cfoRole.id }, // Using CFO role for testing HR high privs
    { empId: 'AL-004', name: 'Emily Chen', email: 'emily@aetherlynx.com', department: 'Finance', roleId: cfoRole.id },
    { empId: 'AL-008', name: 'Karthik Nair', email: 'karthik@aetherlynx.com', department: 'Engineering', roleId: employeeRole.id },
    { empId: 'AL-012', name: 'Rahul Pillai', email: 'rahul@aetherlynx.com', department: 'Engineering', roleId: employeeRole.id },
  ]

  for (const u of users) {
    await prisma.user.upsert({
      where: { empId: u.empId },
      update: {},
      create: { ...u, passwordHash },
    })
  }

  console.log("Database seeded successfully.")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
