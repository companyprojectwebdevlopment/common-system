
module.exports = (role, department, lastNumber) => {
  const roleMap = {
    doctor: 'DOC',
    nurse: 'NUR',
    admin: 'ADM',
    staff: 'STF'
  };

  const deptMap = {
    icu: 'ICU',
    er: 'ER',
    opd: 'OPD',
    general: 'GEN'
  };

  const number = (lastNumber + 1).toString().padStart(4, '0');

  return `${roleMap[role]}-${deptMap[department]}-${number}`;
};