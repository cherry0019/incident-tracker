const router = require('express').Router();
const c = require('../controllers/incidentController');

router.get('/stats', c.stats); // must be before '/:id'
router.route('/').get(c.list).post(c.create);
router.route('/:id').get(c.get).put(c.update).delete(c.remove);

module.exports = router;
