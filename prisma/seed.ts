import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Sembrando base de datos...");

    /* ─── Usuario Admin ─── */
    const adminExists = await prisma.user.findUnique({
        where: { email: "admin@inmobiliaria.com" },
    });

    if (!adminExists) {
        await prisma.user.create({
            data: {
                email: "admin@inmobiliaria.com",
                passwordHash: hashSync("admin123", 10),
                name: "Admin",
            },
        });
        console.log("✅ Usuario admin creado (admin@inmobiliaria.com / admin123)");
    } else {
        console.log("ℹ️  Usuario admin ya existe, omitiendo.");
    }

    /* ─── 10 Leads de prueba ─── */
    const leadCount = await prisma.lead.count();
    if (leadCount > 0) {
        console.log(`ℹ️  Ya existen ${leadCount} leads, omitiendo seed de leads.`);
        return;
    }

    const now = new Date();
    const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
    const daysFromNow = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

    const leads = [
        {
            fullName: "Carlos Méndez",
            phone: "+34 612 345 678",
            email: "carlos.mendez@gmail.com",
            origen: "PORTAL",
            operacion: "VENTA",
            zona: "Retiro, Madrid",
            presupuesto: 450000,
            estado: "NUEVO",
            proximaAccion: "Llamada de seguimiento",
            fechaAccion: daysFromNow(0), // Hoy
            notas: "Interesado en piso reformado, 3 habitaciones mínimo.",
        },
        {
            fullName: "Lucía García",
            phone: "+34 622 456 789",
            email: "lucia.garcia@outlook.es",
            origen: "WEB",
            operacion: "VENTA",
            zona: "Sant Gervasi, Barcelona",
            presupuesto: 820000,
            estado: "CONTACTADO",
            proximaAccion: "Enviar dossier PDF",
            fechaAccion: daysFromNow(1),
            notas: "Busca ático con terraza. Presupuesto flexible.",
        },
        {
            fullName: "Roberto Fernández",
            phone: "+34 633 567 890",
            email: "roberto.f@yahoo.es",
            origen: "REFERIDO",
            operacion: "VENTA",
            zona: "Malasaña, Madrid",
            presupuesto: 315000,
            estado: "NUEVO",
            proximaAccion: "Agendar visita piso piloto",
            fechaAccion: daysAgo(2), // Atrasado
            notas: "Referido por Marta López. Primera compra.",
        },
        {
            fullName: "Ana Belén Torres",
            phone: "+34 644 678 901",
            email: "anabelen.torres@gmail.com",
            origen: "WEB",
            operacion: "ALQUILER",
            zona: "Eixample, Barcelona",
            presupuesto: 1500,
            estado: "VISITA",
            proximaAccion: "Segunda visita con pareja",
            fechaAccion: daysFromNow(3),
            notas: "Alquiler temporal 1 año. Mascota pequeña.",
        },
        {
            fullName: "Miguel Ángel Ruiz",
            phone: "+34 655 789 012",
            email: "maruiz@empresa.com",
            origen: "FRIO",
            operacion: "VENTA",
            zona: "Chamberí, Madrid",
            presupuesto: 580000,
            estado: "OFERTA",
            proximaAccion: "Negociar contraoferta",
            fechaAccion: daysFromNow(0), // Hoy
            notas: "Inversor. Ha hecho oferta 10% por debajo.",
        },
        {
            fullName: "Elena Morales",
            phone: "+34 666 890 123",
            email: "elena.morales@hotmail.com",
            origen: "PORTAL",
            operacion: "ALQUILER",
            zona: "Gracia, Barcelona",
            presupuesto: 1200,
            estado: "CONTACTADO",
            proximaAccion: "Enviar listado de pisos disponibles",
            fechaAccion: daysFromNow(2),
            notas: "Estudiante de doctorado. Busca estudio o 1 hab.",
        },
        {
            fullName: "Javier Ortega",
            phone: "+34 677 901 234",
            email: "j.ortega@protonmail.com",
            origen: "REFERIDO",
            operacion: "TRASPASO",
            zona: "Lavapiés, Madrid",
            presupuesto: 95000,
            estado: "NUEVO",
            proximaAccion: null,
            fechaAccion: null,
            notas: "Interesado en traspaso de local comercial para bar.",
        },
        {
            fullName: "Patricia Navarro",
            phone: "+34 688 012 345",
            email: "patricia.n@gmail.com",
            origen: "WEB",
            operacion: "VENTA",
            zona: "Salamanca, Madrid",
            presupuesto: 1200000,
            estado: "CERRADO",
            proximaAccion: null,
            fechaAccion: null,
            resultadoCierre: "GANADO",
            notas: "Compra cerrada. Piso en calle Serrano. Posible referida.",
        },
        {
            fullName: "Diego Martín",
            phone: "+34 699 123 456",
            email: "diego.martin@icloud.com",
            origen: "PORTAL",
            operacion: "VENTA",
            zona: "Poblenou, Barcelona",
            presupuesto: 375000,
            estado: "PERDIDO",
            proximaAccion: null,
            fechaAccion: null,
            motivoPerdida: "Encontró piso más barato con otra agencia.",
            notas: "Perdido tras 3 visitas. Contactar en 6 meses.",
        },
        {
            fullName: "María José Sánchez",
            phone: "+34 611 234 567",
            email: "mjsanchez@gmail.com",
            origen: "FRIO",
            operacion: "VENTA",
            zona: "Aravaca, Madrid",
            presupuesto: 680000,
            estado: "VISITA",
            proximaAccion: "Preparar informe comparativo de zona",
            fechaAccion: daysAgo(1), // Atrasado ayer
            notas: "Familia con 2 hijos. Busca chalet adosado con jardín.",
        },
    ];

    for (const lead of leads) {
        await prisma.lead.create({ data: lead });
    }

    console.log(`✅ ${leads.length} leads de prueba creados.`);
    console.log("\n📊 Distribución por estado:");

    const stateCounts = leads.reduce(
        (acc, lead) => {
            acc[lead.estado] = (acc[lead.estado] || 0) + 1;
            return acc;
        },
        {} as Record<string, number>
    );

    for (const [estado, count] of Object.entries(stateCounts)) {
        console.log(`   ${estado}: ${count}`);
    }
}

main()
    .catch((e) => {
        console.error("❌ Error en seed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
