const router = require('express').Router();

const { createLedgerEntry } = require('../../controllers/ledger/ledgerController');

router.post('/entry', createLedgerEntry);

module.exports = router;