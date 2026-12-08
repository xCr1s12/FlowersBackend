
// repositorio Base
// Cumple con tener todas las funciones basicas de un repositorio 
// Funcionando asi como una opcion de organizacion de codigo que 
// disminuye las lineas de codigo finales
// Trae un CRUD Completo de uso comun entre repositorios muy usados


export function createBaseRepository(Model) {
  return {
    
    // Busqueda multiple entere colecciones
    async findMany({ filter = {}, sort = { createdAt: -1 }, limit = 0, populate = null, session = null } = {}) {
      let query = Model.find(filter).sort(sort);
      if (limit > 0) query = query.limit(limit);
      if (populate) query = query.populate(populate);
      if (session) query = query.session(session);
      return query.lean();
    },

    // Busqueda por ID
    // recibe la id de un registro para 
    // continuar con la busqueda
    async findById(id, { populate = null, session = null } = {}) {
      let query = Model.findById(id);
      if (populate) query = query.populate(populate);
      if (session) query = query.session(session);
      return query.lean();
    },

    // Busqueda simple 
    // Busca el primer registro que cumpla el 
    // requerimiento o filtro
    async findOne(filter, { populate = null, session = null } = {}) {
      let query = Model.findOne(filter);
      if (populate) query = query.populate(populate);
      if (session) query = query.session(session);
      return query.lean();
    },

    // Crear un nuevo Documento 
    // funciona como un insert 
    async create(data, { session = null } = {}) {
      if (session) {
        const [doc] = await Model.create([data], { session });
        return doc.toJSON();
      }
      const doc = await Model.create(data);
      return doc.toJSON();
    },

    // Modifica un Documento 
    // funciona como un Patch 
    async updateById(id, patch, { session = null } = {}) {
      const options = { new: true, runValidators: true };
      if (session) options.session = session;
      return Model.findByIdAndUpdate(id, { $set: patch }, options).lean();
    },

    // Elimina un Documento 
    // funciona como un DELETE
    async deleteById(id, { session = null } = {}) {
      const options = {};
      if (session) options.session = session;
      return Model.findByIdAndDelete(id, options).lean();
    },
  };
}