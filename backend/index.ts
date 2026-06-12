import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

const app = express();
const prisma = new PrismaClient();
const PORT = 3001;
const JWT_SECRET = 'aetherlynx_enterprise_secret_key_123';

app.use(cors());
app.use(express.json());

// -------------------------------------------------------------
// Middleware: Authentication & RBAC
// -------------------------------------------------------------
const verifyToken = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized: Missing token' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

const requirePermission = (permission: string) => {
  return async (req: any, res: any, next: any) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        include: { role: true }
      });
      if (!user) return res.status(404).json({ error: 'User not found' });

      const permissions = JSON.parse(user.role.permissions);
      if (permissions.includes('ALL') || permissions.includes(permission)) {
        next();
      } else {
        res.status(403).json({ error: `Forbidden: Requires ${permission} permission` });
      }
    } catch (err) {
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
};

// -------------------------------------------------------------
// API Endpoints: Authentication
// -------------------------------------------------------------
app.post('/api/auth/login', async (req: any, res: any) => {
  const { email, password } = req.body;
  
  try {
    // Note: To emulate the frontend's instant persona switcher without passwords, 
    // we also accept "empId" directly in this prototype to bypass actual password checks for the demo.
    const { empId } = req.body;
    let user;

    if (empId) {
       user = await prisma.user.findUnique({ where: { empId }, include: { role: true } });
    } else {
       user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
       if (!user) return res.status(401).json({ error: 'Invalid credentials' });
       const isValid = await bcrypt.compare(password, user.passwordHash);
       if (!isValid) return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user) return res.status(404).json({ error: 'User not found' });

    const token = jwt.sign(
      { id: user.id, empId: user.empId, role: user.role.name, department: user.department },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: user.id, name: user.name, empId: user.empId, department: user.department, role: user.role.name } });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/auth/me', verifyToken, async (req: any, res: any) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { role: true }
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user.id, name: user.name, empId: user.empId, department: user.department, role: user.role.name, permissions: JSON.parse(user.role.permissions) });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// -------------------------------------------------------------
// API Endpoints: Ledger
// -------------------------------------------------------------
app.get('/api/ledger/transactions', verifyToken, async (req: any, res: any) => {
  try {
    // If superadmin or CFO, see all. If employee, see own.
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, include: { role: true }});
    const perms = JSON.parse(user!.role.permissions);

    let transactions;
    if (perms.includes('ALL') || perms.includes('VIEW_LEDGER')) {
      transactions = await prisma.requestedTransaction.findMany({
        include: { requestedBy: { select: { name: true, empId: true, department: true } } },
        orderBy: { createdAt: 'desc' }
      });
    } else {
      transactions = await prisma.requestedTransaction.findMany({
        where: { requestedById: user!.id },
        include: { requestedBy: { select: { name: true, empId: true, department: true } } },
        orderBy: { createdAt: 'desc' }
      });
    }
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/ledger/transaction', verifyToken, async (req: any, res: any) => {
  try {
    const { amount, category, description } = req.body;
    const transaction = await prisma.requestedTransaction.create({
      data: {
        amount,
        category,
        description,
        requestedById: req.user.id,
      }
    });
    
    // Log it
    await prisma.auditLog.create({
      data: {
        actorId: req.user.id,
        action: 'CREATED_TRANSACTION',
        resource: transaction.id,
        details: JSON.stringify({ amount, category, description })
      }
    });

    res.status(201).json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// -------------------------------------------------------------
// API Endpoints: Audit Log
// -------------------------------------------------------------
app.post('/api/audit/log', verifyToken, async (req: any, res: any) => {
  try {
    const { action, resource, details } = req.body;
    const log = await prisma.auditLog.create({
      data: {
        actorId: req.user.id,
        action,
        resource,
        details: JSON.stringify(details),
        ipAddress: req.ip
      }
    });
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/audit/logs', verifyToken, requirePermission('VIEW_LEDGER'), async (req: any, res: any) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: { actor: { select: { name: true, role: { select: { name: true } } } } },
      orderBy: { timestamp: 'desc' },
      take: 100
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});


app.listen(PORT, () => {
  console.log(`Enterprise Backend API running on http://localhost:${PORT}`);
});
