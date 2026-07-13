<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
			uni.cloud.init({
				env: 'cloud1-d4gtsuvbs924789fe',
				traceUser: true
			})
			this.login()
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		methods: {
			async login() {
				try {
					const res = await uni.cloud.callFunction({ name: 'login' })
					console.log('openid:', res.result.openid)
				} catch (e) {
					console.error('login failed:', e)
				}
			}
		}
	}
</script>

<style>
	/*每个页面公共css */
</style>
