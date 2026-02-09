import express from 'express';
import { createClient, getClients, getClientById, updateClient, deleteClient } from '../controllers/clientController.js';
import upload from '../config/multer.js';

const router = express.Router();

router.post('/', upload.fields([{ name: 'proposal' }, { name: 'quotation' }, { name: 'contract' }]), createClient);
router.get('/', getClients);
router.get('/:id', getClientById);
router.put('/:id', upload.fields([{ name: 'proposal' }, { name: 'quotation' }, { name: 'contract' }]), updateClient);
router.delete('/:id', deleteClient);

export default router;