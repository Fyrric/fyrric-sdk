// Simple test for Fyrric SDK
const Fyrric = require('./index.js');

const fyrric = new Fyrric('gc_live_bfea86d0c7a441dda72752f29084064b');

async function test() {
    console.log('Testing Fyrric SDK...\n');

    try {
        // Test 1: Get leaderboard
        console.log('1. Getting top players...');
        const top = await fyrric.leaderboard.getTop('global', { limit: 5 });
        console.log('✅ Success! Top players:', JSON.stringify(top, null, 2));
        
        // Test 2: Submit score
        console.log('\n2. Submitting test score...');
        const submit = await fyrric.leaderboard.submit('global', 'sdk_test', 7777, {
            playerName: 'SDK Tester'
        });
        console.log('✅ Success! Score submitted:', JSON.stringify(submit, null, 2));
        
        // Test 3: Track analytics
        console.log('\n3. Tracking analytics event...');
        const track = await fyrric.analytics.track('sdk_test_event', {
            playerId: 'sdk_test',
            properties: { test: true }
        });
        console.log('✅ Success! Event tracked:', JSON.stringify(track, null, 2));
        
        console.log('\n🎉 All tests passed! SDK is working perfectly!');
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

test();
