'use strict';
exports.main = async (event, context) => {
  return {
    code: 0,
    msg: 'ok',
    data: {
      now: Date.now(),
      platform: context.PLATFORM || 'H5',
      env: context.ENV || 'unknown',
      appId: context.APPID || 'unknown',
      region: context.REGION || 'unknown'
    }
  };
};
