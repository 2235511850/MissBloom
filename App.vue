<script>
	export default {
		onLaunch: function() {
			uni.cloud.init({
				env: 'cloud1-d4gtsuvbs924789fe',
				traceUser: true
			})
			this.login()
		},
		onShow: function() {
		},
		onHide: function() {
		},
			methods: {
			async login() {
				try {
					await uni.cloud.callFunction({ name: 'login' })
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
