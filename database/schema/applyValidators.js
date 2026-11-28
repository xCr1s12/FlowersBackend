import mongoose from "mongoose";
import { User, Flower, Obsequio, Garden } from "./index.js";
import {
  userValidator,
  flowerValidator,
  obsequioValidator,
  gardenValidator,
} from "./validators.js";

const targets = [
  { model: User, ...userValidator },
  { model: Flower, ...flowerValidator },
  { model: Obsequio, ...obsequioValidator },
  { model: Garden, ...gardenValidator },
];

export async function applyValidators() {
  const db = mongoose.connection.db;

  for (const { model, validator } of targets) {
    await model.init();

    await db.command({
      collMod: model.collection.name,
      validator,
      validationLevel: "strict",
      validationAction: "error",
    });

    console.log(`Validador aplicado a "${model.collection.name}"`);
  }
}