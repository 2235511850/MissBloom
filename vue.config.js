const path = require('path')

module.exports = {
    configureWebpack: {
        plugins: []
    },
    chainWebpack: config => {
        // 复制 cloudfunctions 到编译输出目录
        config.plugin('copy').tap(([copies]) => {
            copies.push({
                from: path.join(__dirname, 'cloudfunctions'),
                to: path.join(__dirname, 'unpackage/dist/dev/mp-weixin/cloudfunctions')
            })
            return [copies]
        })
    }
}
