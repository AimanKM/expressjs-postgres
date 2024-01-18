"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeUndefinedValues = void 0;
const removeUndefinedValues = (obj) => {
    Object.keys(obj).forEach((key) => {
        if (obj[key] === undefined) {
            delete obj[key];
        }
    });
    return obj;
};
exports.removeUndefinedValues = removeUndefinedValues;
