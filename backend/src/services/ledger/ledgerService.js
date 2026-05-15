const pool = require('../../config/db');
const { generateHash } = require('../../utils/ledger/hashGenerator');

const createLedgerEntry = async (data) => {

  const {
    bill_id,
    tenant_id,
    owner_id,
    transaction_type,
    amount,
    previous_balance,
    new_balance
  } = data;

  // get last hash for chaining
  const last = await pool.query(
    `SELECT hash FROM ledger_transactions
     ORDER BY created_at DESC LIMIT 1`
  );

  const previous_hash = last.rows[0]?.hash || 'GENESIS';

  const hash = generateHash({
    bill_id,
    tenant_id,
    amount,
    previous_hash
  });

  const result = await pool.query(
    `INSERT INTO ledger_transactions
    (bill_id, tenant_id, owner_id, transaction_type,
     amount, previous_balance, new_balance,
     hash, previous_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [
      bill_id,
      tenant_id,
      owner_id,
      transaction_type,
      amount,
      previous_balance,
      new_balance,
      hash,
      previous_hash
    ]
  );

  return result.rows[0];
};

module.exports = { createLedgerEntry };