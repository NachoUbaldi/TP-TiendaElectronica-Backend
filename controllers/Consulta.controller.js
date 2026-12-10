const mongoose = require('mongoose');
const Consulta = require('../models/Consulta.model.js');
const MailerService = require('../services/mailer.service.js');

const ESTADOS_VALIDOS = ['pendiente', 'leida', 'respondida'];

// Enviar una consulta (endpoint público del formulario de contacto)
exports.createConsulta = async (req, res) => {
  try {
    const { nombre, email, telefono, asunto, mensaje } = req.body;
    const consulta = new Consulta({ nombre, email, telefono, asunto, mensaje });
    await consulta.save();

    // Notificación por email (si hay SMTP configurado o logueo en modo DEV)
    MailerService.sendContactEmail(consulta).catch(err => {
      console.log('Error enviando notificación por email:', err.message);
    });

    res.status(201).json({ message: 'Consulta enviada con éxito', consulta });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Listar consultas (solo admin, con filtro opcional ?estado=pendiente|leida|respondida)
exports.getConsultas = async (req, res) => {
  try {
    const filtro = {};
    if (req.query.estado) {
      if (!ESTADOS_VALIDOS.includes(req.query.estado)) {
        return res.status(400).json({ message: 'Estado inválido. Valores permitidos: pendiente, leida, respondida' });
      }
      filtro.estado = req.query.estado;
    }
    const consultas = await Consulta.find(filtro).sort({ createdAt: -1 });
    res.json(consultas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Actualizar estado y/o anotación interna de una consulta (solo admin)
exports.updateEstadoConsulta = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de consulta inválido' });
    }

    const updates = {};

    if (req.body.estado !== undefined) {
      if (!ESTADOS_VALIDOS.includes(req.body.estado)) {
        return res.status(400).json({ message: 'El estado debe ser: pendiente, leida o respondida' });
      }
      updates.estado = req.body.estado;
    }

    if (req.body.notaAdmin !== undefined) {
      if (typeof req.body.notaAdmin !== 'string') {
        return res.status(400).json({ message: 'La anotación interna debe ser un texto válido' });
      }
      if (req.body.notaAdmin.trim().length > 2000) {
        return res.status(400).json({ message: 'La anotación interna no puede superar los 2000 caracteres' });
      }
      updates.notaAdmin = req.body.notaAdmin.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'Debe enviar al menos un campo para actualizar (estado o notaAdmin)' });
    }

    const consulta = await Consulta.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );
    if (!consulta) {
      return res.status(404).json({ message: 'Consulta no encontrada' });
    }
    res.json(consulta);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Eliminar una consulta (solo admin)
exports.deleteConsulta = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de consulta inválido' });
    }
    const consulta = await Consulta.findByIdAndDelete(id);
    if (!consulta) {
      return res.status(404).json({ message: 'Consulta no encontrada' });
    }
    res.json({ message: 'Consulta eliminada correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
