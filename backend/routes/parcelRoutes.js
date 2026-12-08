const r = require('express').Router();
const P = require('../models/Parcel');
const H = require('../models/Hub');
const C = require('../models/Customer');
const auth = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validateParcel');
const events = require('../events/parcelEvents');
const { wrap, fail } = require('./util');
const { randomUUID } = require('crypto');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const lookup = id => id.startsWith('SP') ? { trackingId: id } : { _id: id };

r.post('/', auth, authorize('customer'), validate, wrap(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const h = await H.findById(originHubId);
  if (!h || !h.isOperational) return fail(res, 400, 'Origin hub unavailable');
  const c = await C.findById(req.user.id);
  if (!c) return fail(res, 401, 'Customer not found');
  const charge = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  const p = await P.create({
    trackingId: 'SP' + randomUUID(),
    customerId: c.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge,
    estimatedDeliveryDate: new Date(Date.now()+86400000*(serviceType === "express" ? 2 : 5)),
    statusHistory: [{ status: 'booked' }]
  });
  events.emit('parcel-booked', { trackingId: p.trackingId, destinationCity, customerEmail: c.email });
  res.status(201).json(p);
}));

r.get('/my', auth, authorize('customer'), wrap(async (req, res) =>
  res.json(await P.find({ customerId: req.user.id }).sort({ createdAt: -1 }).populate('originHubId', 'name city'))
));

r.get('/operations', auth, authorize('agent'), wrap(async (req, res) =>
  res.json(await P.find().select('-customerId').sort({ createdAt: -1 }).populate('originHubId', 'name city'))
));

r.get('/track/:trackingId', wrap(async (req, res) => {
  const p = await P.findOne({ trackingId: req.params.trackingId })
    .select('trackingId originHubId destinationCity weightKg serviceType charge status statusHistory createdAt updatedAt estimatedDeliveryDate')
    .populate('originHubId', 'name city');
  if (!p) return fail(res, 404, 'Parcel not found');
  res.json({trackingId:p.trackingId,originHubId:{name:p.originHubId?.name,city:p.originHubId?.city},destinationCity:p.destinationCity,status:p.status,serviceType:p.serviceType,weightKg:p.weightKg,charge:p.charge,estimatedDeliveryDate:p.estimatedDeliveryDate,statusHistory:p.statusHistory.map(h=>({status:h.status,changedAt:h.changedAt}))});
}));

r.get('/:id', auth, wrap(async (req, res) => {
  const p = await P.findOne(lookup(req.params.id)).populate('originHubId', 'name city');
  if (!p) return fail(res, 404, 'Parcel not found');
  if (req.user.role !== 'admin' && String(p.assignedAgentId) !== req.user.id && String(p.customerId) !== req.user.id) return fail(res, 403, 'Not your parcel');
  res.json(p);
}));

r.patch('/:id/cancel', auth, wrap(async (req, res) => {
  const p = await P.findOne(lookup(req.params.id));
  if (!p) return fail(res, 404, 'Parcel not found');
  if (String(p.customerId) !== req.user.id) return fail(res, 403, 'Not your parcel');
  if (p.status !== 'booked') return fail(res, 400, 'Only booked parcels can be cancelled');
  const updated = await P.findOneAndUpdate(
    { _id: p.id, status: 'booked' },
    { $set: { status: 'cancelled' }, $push: { statusHistory: { status: 'cancelled', changedAt: new Date() } } },
    { new: true }
  );
  if (!updated) return fail(res, 400, 'Status changed');
  res.json(updated);
}));

r.patch('/:id/status', auth, authorize('agent'), wrap(async (req, res) => {
  const p = await P.findOne(lookup(req.params.id));
  if (!p) return fail(res, 404, 'Parcel not found');
  const i = FLOW.indexOf(p.status);
  const status = req.body.status;
  if (i < 0 || i >= FLOW.length - 1 || FLOW[i + 1] !== status) return fail(res, 400, 'Invalid status transition');
  const updated = await P.findOneAndUpdate(
    { _id: p.id, status: p.status },
    { $set: { status }, $push: { statusHistory: { status, changedAt: new Date() } } },
    { new: true, runValidators: true }
  );
  if (!updated) return fail(res, 400, 'Status changed');
  res.json(updated);
}));

r.patch('/:id/assign',auth,authorize('admin'),wrap(async(req,res)=>{const agent=await C.findOne({_id:req.body.agentId,role:'agent'});if(!agent)return fail(res,400,'Invalid agent');const p=await P.findOneAndUpdate({...lookup(req.params.id),status:{$nin:['delivered','cancelled']}},{$set:{assignedAgentId:agent.id}},{new:true});if(!p)return fail(res,404,'Active parcel not found');res.json(p);}));
r.patch('/:id/location',auth,authorize('agent'),wrap(async(req,res)=>{const {latitude,longitude,accuracy}=req.body;if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)return fail(res,400,'Invalid coordinates');const point={latitude,longitude,accuracy:Number.isFinite(accuracy)&&accuracy>=0?accuracy:undefined,timestamp:new Date(),source:'GPS'};const p=await P.findOneAndUpdate({...lookup(req.params.id),assignedAgentId:req.user.id,status:{$in:['in-transit','out-for-delivery']}},{$set:{currentLocation:point,lastLocationUpdate:point.timestamp},$push:{locationHistory:{$each:[point],$slice:-500}}},{new:true,runValidators:true});if(!p)return fail(res,403,'No assigned active parcel');res.json({currentLocation:p.currentLocation});}));
module.exports = r;
