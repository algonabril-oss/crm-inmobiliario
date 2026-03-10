type Lead = any;
type Client = any;
type User = any;

const now = new Date();

let __data = {
    users: [
        {
            id: "user-admin-seed",
            name: "Admin",
            email: "admin@crminmo.local",
            passwordHash: "$2a$10$wT282D2x5Y8w.x.sH2C0D.M84n4.6M7.2G/O50I2P5B00x.N1w8S.",
            createdAt: now,
            updatedAt: now,
        }
    ],
    clients: [
        {
            id: "client-1",
            fullName: "Carlos Jiménez",
            email: "carlos@ejemplo.com",
            phone: "600123456",
            origen: "WEB",
            operacion: "VENTA",
            zona: "Madrid Centro",
            presupuesto: 350000,
            notas: "Cliente VIP, paga al contado. Convertido tras visita a piso en Gran Vía.",
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            userId: "user-admin-seed",
            leadId: "lead-closed-won-1"
        }
    ],
    leads: [
        {
            id: "lead-new-1",
            fullName: "María González",
            email: "maria.g@ejemplo.com",
            phone: "+34 600 111 222",
            origen: "PORTAL_INMOBILIARIO",
            operacion: "VENTA",
            zona: "Madrid Centro",
            presupuesto: 450000,
            estado: "NUEVO",
            proximaAccion: "Llamar para cualificar",
            fechaAccion: new Date(now.getTime() + 1000 * 60 * 60 * 24), // Mañana
            notas: "Interesada en piso de 3 habitaciones.",
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            userId: "user-admin-seed",
            resultadoCierre: null,
            motivoPerdida: null,
        },
        {
            id: "lead-contacted-1",
            fullName: "Juan Pérez",
            email: "juan.perez@ejemplo.com",
            phone: "654321987",
            origen: "WEB",
            operacion: "ALQUILER",
            zona: "Barcelona Eixample",
            presupuesto: 1500,
            estado: "CONTACTADO",
            proximaAccion: "Enviar listado de inmuebles",
            fechaAccion: new Date(now.getTime() - 1000 * 60 * 60 * 24), // Ayer (Vencido)
            notas: "Busca alquiler con opción a compra.",
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            userId: "user-admin-seed",
            resultadoCierre: null,
            motivoPerdida: null,
        },
        {
            id: "lead-visit-1",
            fullName: "Laura Martínez",
            email: "laura.m@ejemplo.com",
            phone: "678123456",
            origen: "REFERIDO",
            operacion: "VENTA",
            zona: "Valencia Ruzafa",
            presupuesto: 280000,
            estado: "VISITA",
            proximaAccion: "Segunda visita con arquitecto",
            fechaAccion: new Date(now.getTime() + 1000 * 60 * 60 * 48), // Pasado mañana
            notas: "Le gustó el ático, pero quiere reformar cocina.",
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            userId: "user-admin-seed",
            resultadoCierre: null,
            motivoPerdida: null,
        },
        {
            id: "lead-closed-won-1",
            fullName: "Carlos Jiménez",
            email: "carlos@ejemplo.com",
            phone: "600123456",
            origen: "WEB",
            operacion: "VENTA",
            zona: "Madrid Centro",
            presupuesto: 350000,
            estado: "CERRADO",
            proximaAccion: null,
            fechaAccion: null,
            notas: "Cliente VIP, convertida a venta real.",
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            userId: "user-admin-seed",
            resultadoCierre: "GANADO",
            motivoPerdida: null,
        }
    ]
};

// Generación de UUID simple (v4 mock)
function uuid() {
    return 'xxxx-xxxx-4xxx-yxxx-xxxx-xxxx'.replace(/[xy]/g, function (c) {
        let r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function matchWhere(element: any, where: any): boolean {
    if (!where) return true;
    for (const key of Object.keys(where)) {
        if (key === 'OR' && Array.isArray(where.OR)) {
            const passedOr = where.OR.some((orCondition: any) => matchWhere(element, orCondition));
            if (!passedOr) return false;
            continue;
        }

        const condition = where[key];
        const val = element[key];

        if (condition !== null && typeof condition === 'object' && !Array.isArray(condition) && !(condition instanceof Date)) {
            let passedObj = true;
            if ('in' in condition && Array.isArray(condition.in)) {
                if (!condition.in.includes(val)) passedObj = false;
            }
            if ('notIn' in condition && Array.isArray(condition.notIn)) {
                if (condition.notIn.includes(val)) passedObj = false;
            }
            if ('contains' in condition) {
                if (!val || typeof val !== 'string') passedObj = false;
                else if (!val.toLowerCase().includes(condition.contains.toLowerCase())) passedObj = false;
            }
            if ('lt' in condition) {
                if (val == null || val >= condition.lt) passedObj = false;
            }
            if ('lte' in condition) {
                if (val == null || val > condition.lte) passedObj = false;
            }
            if ('gt' in condition) {
                if (val == null || val <= condition.gt) passedObj = false;
            }
            if ('gte' in condition) {
                if (val == null || val < condition.gte) passedObj = false;
            }
            if (!passedObj) return false;
        } else {
            // Evaluacion literal
            let match = false;
            if (condition === null) match = val === null || val === undefined;
            else if (condition instanceof Date && val instanceof Date) match = condition.getTime() === val.getTime();
            else match = val === condition;

            if (!match) return false;
        }
    }
    return true;
}

export const mockPrisma = {
    user: {
        findUnique: async ({ where }: any) => {
            return __data.users.find(u => matchWhere(u, where)) || null;
        }
    },
    client: {
        count: async () => __data.clients.length,
        findMany: async ({ where, orderBy, take, skip }: any = {}) => {
            let res = __data.clients.filter(c => matchWhere(c, where));
            if (take) res = res.slice(skip || 0, (skip || 0) + take);
            return res;
        },
        findFirst: async ({ where }: any) => {
            return __data.clients.find(c => matchWhere(c, where)) || null;
        },
        findUnique: async ({ where, include }: any = {}) => {
            const client: any = __data.clients.find(c => matchWhere(c, where));
            if (!client) return null;
            if (include?.lead && client.leadId) {
                client.lead = __data.leads.find(l => l.id === client.leadId) || null;
            }
            return client;
        },
        create: async ({ data }: any) => {
            const newClient = {
                id: `client-${uuid()}`,
                ...data,
                createdAt: new Date(),
                updatedAt: new Date()
            };
            __data.clients.push(newClient);
            return newClient;
        },
        update: async ({ where, data }: any) => {
            const idx = __data.clients.findIndex(c => matchWhere(c, where));
            if (idx === -1) throw new Error("Client record to update not found.");

            const existing = __data.clients[idx];
            const updated = { ...existing, ...data, updatedAt: new Date() };
            __data.clients[idx] = updated;
            return updated;
        }
    },
    lead: {
        count: async ({ where }: any = {}) => {
            return __data.leads.filter(l => matchWhere(l, where)).length;
        },
        findMany: async ({ where, orderBy, take, skip }: any = {}) => {
            let res = __data.leads.filter(l => matchWhere(l, where));
            if (take) res = res.slice(skip || 0, (skip || 0) + take);
            return res;
        },
        findFirst: async ({ where, include }: any = {}) => {
            const lead: any = __data.leads.find(l => matchWhere(l, where));
            if (!lead) return null;
            if (include?.client) {
                lead.client = __data.clients.find(c => c.leadId === lead.id) || null;
            }
            return lead;
        },
        create: async ({ data }: any) => {
            const newLead = {
                id: `lead-${uuid()}`,
                ...data,
                createdAt: new Date(),
                updatedAt: new Date(),
                deletedAt: null,
                resultadoCierre: null,
                motivoPerdida: null,
                userId: "user-admin-seed",
                client: null
            };
            __data.leads.push(newLead);
            return newLead;
        },
        update: async ({ where, data }: any) => {
            const idx = __data.leads.findIndex(l => matchWhere(l, where));
            if (idx === -1) throw new Error("Record to update not found.");

            const existing = __data.leads[idx];
            const updated = { ...existing, ...data, updatedAt: new Date() };
            __data.leads[idx] = updated;
            return updated;
        }
    },
    $transaction: async (callback: (tx: any) => Promise<any>) => {
        // En memoria no importa el rollback transaccional para la demo,
        // simplemente ejecutamos la promesa proporcionando this como tx
        return callback(mockPrisma);
    }
};
