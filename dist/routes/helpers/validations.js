"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailFormat = void 0;
const emailFormat = (value) => value && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z0-9-]{2,63}$/i.test(value)
    ? false
    : true;
exports.emailFormat = emailFormat;
