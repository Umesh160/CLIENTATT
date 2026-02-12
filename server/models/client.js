import mongoose from "mongoose";

const clientSchema = new mongoose.Schema({
    date: { type: Date, required: false },
    clientName: { type: String, required: false },
    clientEmail: { type: String, required: true, message:'Email is required' },
    companyName: { type: String, required: false },
    companyRegister: { type: String, enum: ['Yes', 'No'], required: false },
    clientPhone: { 
        type: String, 
        required: false
    },
    category: {type: String, required: false,enum: ['Web Development', 'App Development', 'UI/UX Design', 'Digital Marketing', 'Consulting']},
    subCategory: { type: String, required: false },
    clientStatus: { type: String, required: false, enum: ["FollowUp Client", "Final Client", "Rejected"]},
    rejectionReason: { type: String, default: '' },
    Reruirements: { type: String, required: false },
    requirements: [{
        date: { type: Date, default: Date.now },
        description: { type: String }
    }],
    clientBudget: { type: String, default: '' },
    officeBudget: { type: String, default: '' },
    projectPayment: { type: String, default: '' },
    initialPayment: { type: String, default: '' },
    initialPaymentDate: { type: Date },
    midPayment: { type: String, default: '' },
    midPaymentDate: { type: Date },
    finalPayment: { type: String, default: '' },
    finalPaymentDate: { type: Date },
    duePayment: { type: String, default: '' },
    projectTimeline: { type: String, default: '' },
    assignedEmployee: { type: String, default: '' },
    followups: [{
        date: { type: Date, default: Date.now },
        notes: { type: String }
    }],
    files: [
        {
            type: {
                type: String,
                enum: ["Proposal", "Quotation", "Contract"],
            },
            path: {
                type: String,
            },
        },
    ],
    createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

const Client = mongoose.model("Client", clientSchema);
export default Client;