import {Router} from 'express'
import {validate} from '../../middleware/validate.js'
import { registrationSchema, loginSchema } from './auth.schema.js'
import { getMe, login, register } from './auth.controller.js'
import { authenticate } from '../../middleware/authenticate.js'
const router = Router()

router.post('/register', validate(registrationSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authenticate, getMe);

export default router