// Simple test script to verify API functionality
// Run with: node test-api.js

const API_URL = 'http://localhost:5000/api';

let accessToken = '';
let userId = '';
let matchId = '';

const headers = () => ({
  'Content-Type': 'application/json',
  ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
});

async function testAPI() {
  console.log('🧪 Testing Dating App API...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣  Health Check');
    const healthRes = await fetch(`${API_URL}/health`);
    const health = await healthRes.json();
    console.log('   ✅', health.message);

    // Test 2: Register User
    console.log('\n2️⃣  Register User');
    const signupRes = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        email: `test${Date.now()}@example.com`,
        password: 'password123',
      }),
    });
    const signup = await signupRes.json();
    if (signup.success) {
      console.log('   ✅ User registered:', signup.data.user.email);
      accessToken = signup.data.accessToken;
      userId = signup.data.user._id;
    } else {
      console.log('   ❌ Registration failed:', signup.message);
      return;
    }

    // Test 3: Create Profile
    console.log('\n3️⃣  Create Profile');
    const profileRes = await fetch(`${API_URL}/profile`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        name: 'Test User',
        age: 25,
        gender: 'male',
        lookingFor: 'female',
        bio: 'Testing the API',
        interests: ['coding', 'music'],
      }),
    });
    const profile = await profileRes.json();
    if (profile.success) {
      console.log('   ✅ Profile created:', profile.data.profile.name);
    } else {
      console.log('   ❌ Profile creation failed:', profile.message);
    }

    // Test 4: Get My Profile
    console.log('\n4️⃣  Get My Profile');
    const getProfileRes = await fetch(`${API_URL}/profile/me`, {
      headers: headers(),
    });
    const getProfile = await getProfileRes.json();
    if (getProfile.success) {
      console.log('   ✅ Profile retrieved');
    } else {
      console.log('   ❌ Failed to get profile');
    }

    // Test 5: Get Suggestions
    console.log('\n5️⃣  Get Swipe Suggestions');
    const suggestionsRes = await fetch(`${API_URL}/swipe/suggestions?limit=5`, {
      headers: headers(),
    });
    const suggestions = await suggestionsRes.json();
    if (suggestions.success) {
      console.log(
        '   ✅ Got suggestions:',
        suggestions.data.profiles.length,
        'profiles'
      );
    } else {
      console.log('   ❌ Failed to get suggestions');
    }

    // Test 6: Get Matches
    console.log('\n6️⃣  Get Matches');
    const matchesRes = await fetch(`${API_URL}/matches`, {
      headers: headers(),
    });
    const matches = await matchesRes.json();
    if (matches.success) {
      console.log('   ✅ Got matches:', matches.data.matches.length);
    } else {
      console.log('   ❌ Failed to get matches');
    }

    // Test 7: Get Notifications
    console.log('\n7️⃣  Get Notifications');
    const notificationsRes = await fetch(`${API_URL}/notifications`, {
      headers: headers(),
    });
    const notifications = await notificationsRes.json();
    if (notifications.success) {
      console.log('   ✅ Got notifications:', notifications.data.notifications.length);
    } else {
      console.log('   ❌ Failed to get notifications');
    }

    // Test 8: Update Location
    console.log('\n8️⃣  Update Location');
    const locationRes = await fetch(`${API_URL}/profile/location`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({
        latitude: 40.7128,
        longitude: -74.0060,
        city: 'New York',
        state: 'NY',
        country: 'USA',
      }),
    });
    const location = await locationRes.json();
    if (location.success) {
      console.log('   ✅ Location updated');
    } else {
      console.log('   ❌ Failed to update location');
    }

    // Test 9: Get Unread Notification Count
    console.log('\n9️⃣  Get Unread Count');
    const unreadRes = await fetch(`${API_URL}/notifications/unread-count`, {
      headers: headers(),
    });
    const unread = await unreadRes.json();
    if (unread.success) {
      console.log('   ✅ Unread count:', unread.data.count);
    } else {
      console.log('   ❌ Failed to get unread count');
    }

    // Test 10: Logout
    console.log('\n🔟  Logout');
    const logoutRes = await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      headers: headers(),
    });
    const logout = await logoutRes.json();
    if (logout.success) {
      console.log('   ✅ Logged out successfully');
    } else {
      console.log('   ❌ Logout failed');
    }

    console.log('\n✅ All tests completed!\n');
  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    console.error(
      '\nMake sure the server is running on',
      API_URL,
      '\n'
    );
  }
}

// Run tests
testAPI();
