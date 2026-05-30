import { PrismaClient, UserRole } from '@prisma/client'
import * as bcrypt from 'bcrypt'

// Initialize Prisma directly
const prisma = new PrismaClient()

async function main() {
    const email = 'admin@syst.ai'
    const password = 'superuser123'
    // Use 10 rounds as standard
    const hashedPassword = await bcrypt.hash(password, 10)

    console.log('Creating Super Admin...')

    const user = await prisma.user.upsert({
        where: { email },
        update: {
            role: 'SUPER_ADMIN' as UserRole, // Casting in case enum isn't updated in types yet
            password: hashedPassword,
            permissions: ['ALL_ACCESS']
        },
        create: {
            email,
            password: hashedPassword,
            firstName: 'Super',
            lastName: 'Admin',
            role: 'SUPER_ADMIN' as UserRole,
            permissions: ['ALL_ACCESS']
        },
    })

    console.log('--------------------------------------------------')
    console.log('User created successfully:')
    console.log(`Email:    ${user.email}`)
    console.log(`Password: ${password}`)
    console.log(`Role:     ${user.role}`)
    console.log('--------------------------------------------------')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
