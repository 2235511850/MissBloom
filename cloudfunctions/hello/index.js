const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event, context) => {
  return {
    message: 'Hello from cloud function!',
    time: new Date().toISOString(),
    youSent: event
  }
}