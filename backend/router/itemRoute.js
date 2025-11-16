import express from 'express'
import ItemController from '../controllers/ItemController.js'
import RouteMiddleware from '../middleware/RouteMiddleware.js'

const router = express.Router()
const ctrl = new ItemController()
const auth = new RouteMiddleware()

router.get('/', ctrl.index)
router.get('/:id', ctrl.show)
// protected create route
router.post('/', auth.check, ctrl.store)

export default router
