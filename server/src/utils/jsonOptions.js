// Sends `id` instead of MongoDB's `_id` and hides the internal version field.
export const jsonOptions = {
  virtuals: true,
  versionKey: false,
  transform: (doc, json) => {
    delete json._id;
    return json;
  },
};
