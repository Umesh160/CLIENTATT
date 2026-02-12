import Client from '../models/client.js';

export const createClient = async (req, res) => {
    try {
        const clientData = JSON.parse(req.body.data || '{}');
        const files = [];
        
        if (req.files) {
            if (req.files.proposal) files.push({ type: 'Proposal', path: req.files.proposal[0].path });
            if (req.files.quotation) files.push({ type: 'Quotation', path: req.files.quotation[0].path });
            if (req.files.contract) files.push({ type: 'Contract', path: req.files.contract[0].path });
        }
        
        const client = new Client({ ...clientData, files });
        await client.save();
        res.status(201).json(client);
    } catch (error) {
        console.error('Error creating client:', error.message);
        res.status(400).json({ error: error.message });
    }
};

export const getClients = async (req, res) => {
    try {
        const clients = await Client.find();
        res.json(clients);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const getClientById = async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);
        if (!client) return res.status(404).json({ error: 'Client not found' });
        res.json(client);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateClient = async (req, res) => {
    try {
        const clientData = JSON.parse(req.body.data || '{}');
        const newFiles = [];
        
        if (req.files) {
            if (req.files.proposal) newFiles.push({ type: 'Proposal', path: req.files.proposal[0].path });
            if (req.files.quotation) newFiles.push({ type: 'Quotation', path: req.files.quotation[0].path });
            if (req.files.contract) newFiles.push({ type: 'Contract', path: req.files.contract[0].path });
        }
        
        if (newFiles.length > 0) {
            const existingClient = await Client.findById(req.params.id);
            const existingFiles = existingClient?.files || [];
            const updatedFiles = [...existingFiles];
            
            newFiles.forEach(newFile => {
                const existingIndex = updatedFiles.findIndex(f => f.type === newFile.type);
                if (existingIndex >= 0) {
                    updatedFiles[existingIndex] = newFile;
                } else {
                    updatedFiles.push(newFile);
                }
            });
            
            clientData.files = updatedFiles;
        }
        
        const client = await Client.findByIdAndUpdate(req.params.id, clientData, { new: true, runValidators: true });
        if (!client) return res.status(404).json({ error: 'Client not found' });
        res.json(client);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const deleteClient = async (req, res) => {
    try {
        const client = await Client.findByIdAndDelete(req.params.id);
        if (!client) return res.status(404).json({ error: 'Client not found' });
        res.json({ message: 'Client deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};