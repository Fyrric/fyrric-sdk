/**
 * Fyrric SDK - Backend as a Service for Games
 * Official JavaScript SDK
 */

class FyrricAuth {
    constructor(client) {
        this.client = client;
    }

    async register(email, username, password) {
        return this.client.request('POST', '/api/v1/auth/register', {
            email,
            username,
            password
        });
    }

    async login(email, password) {
        const response = await this.client.request('POST', '/api/v1/auth/login', {
            email,
            password
        });
        
        if (response.token) {
            this.client.token = response.token;
        }
        
        return response;
    }

    async loginAsGuest() {
        const response = await this.client.request('POST', '/api/v1/auth/guest');
        
        if (response.token) {
            this.client.token = response.token;
        }
        
        return response;
    }
}

class FyrricLeaderboard {
    constructor(client) {
        this.client = client;
    }

    async submit(leaderboardId, playerId, score, options = {}) {
        return this.client.request('POST', '/api/v1/leaderboard/submit', {
            leaderboardId,
            playerId,
            playerName: options.playerName,
            score,
            metadata: options.metadata,
            season: options.season
        });
    }

    async getTop(leaderboardId, options = {}) {
        const params = new URLSearchParams({
            limit: options.limit || 10,
            offset: options.offset || 0,
            season: options.season || 'default'
        });
        
        return this.client.request('GET', `/api/v1/leaderboard/top/${leaderboardId}?${params}`);
    }

    async getPlayerRank(leaderboardId, playerId, options = {}) {
        const params = new URLSearchParams({
            season: options.season || 'default'
        });
        
        return this.client.request('GET', `/api/v1/leaderboard/rank/${leaderboardId}/${playerId}?${params}`);
    }

    async getHistory(leaderboardId, playerId, options = {}) {
        const params = new URLSearchParams({
            season: options.season || 'default',
            limit: options.limit || 20
        });
        
        return this.client.request('GET', `/api/v1/leaderboard/history/${leaderboardId}/${playerId}?${params}`);
    }
}

class FyrricMatchmaking {
    constructor(client) {
        this.client = client;
    }

    async findMatch(options) {
        return this.client.request('POST', '/api/v1/matchmaking/find', {
            mode: options.mode,
            playerId: options.playerId,
            skillRating: options.skillRating,
            region: options.region,
            partySize: options.partySize || 1
        });
    }

    async createLobby(options) {
        return this.client.request('POST', '/api/v1/matchmaking/lobby/create', {
            name: options.name,
            mode: options.mode,
            maxPlayers: options.maxPlayers || 8,
            isPrivate: options.isPrivate || false,
            settings: options.settings
        });
    }

    async joinLobby(lobbyCode, playerId, options = {}) {
        return this.client.request('POST', '/api/v1/matchmaking/lobby/join', {
            lobbyCode,
            playerId,
            skillRating: options.skillRating
        });
    }

    async startMatch(matchId) {
        return this.client.request('POST', `/api/v1/matchmaking/match/${matchId}/start`);
    }

    async completeMatch(matchId, results = {}) {
        return this.client.request('POST', `/api/v1/matchmaking/match/${matchId}/complete`, {
            results
        });
    }

    async getMatchStatus(matchId) {
        return this.client.request('GET', `/api/v1/matchmaking/match/${matchId}`);
    }
}

class FyrricSaves {
    constructor(client) {
        this.client = client;
    }

    async save(playerId, data) {
        return this.client.request('POST', '/api/v1/saves/save', {
            playerId,
            data
        });
    }

    async load(playerId) {
        return this.client.request('GET', `/api/v1/saves/load/${playerId}`);
    }

    async delete(playerId) {
        return this.client.request('DELETE', `/api/v1/saves/delete/${playerId}`);
    }
}

class FyrricAnalytics {
    constructor(client) {
        this.client = client;
    }

    async track(eventName, options = {}) {
        return this.client.request('POST', '/api/v1/analytics/track', {
            eventName,
            playerId: options.playerId,
            properties: options.properties
        });
    }

    async getEvents(options = {}) {
        const params = new URLSearchParams({
            startDate: options.startDate || '',
            endDate: options.endDate || '',
            limit: options.limit || 50
        });
        
        return this.client.request('GET', `/api/v1/analytics/events?${params}`);
    }

    async getDailyActiveUsers(days = 30) {
        return this.client.request('GET', `/api/v1/analytics/dau?days=${days}`);
    }
}

class Fyrric {
    constructor(apiKey, options = {}) {
        if (!apiKey) {
            throw new Error('API key is required');
        }

        this.apiKey = apiKey;
        this.baseURL = options.baseURL || 'https://acceptable-vision-production-c76a.up.railway.app';
        this.token = null;

        // Initialize modules
        this.auth = new FyrricAuth(this);
        this.leaderboard = new FyrricLeaderboard(this);
        this.matchmaking = new FyrricMatchmaking(this);
        this.saves = new FyrricSaves(this);
        this.analytics = new FyrricAnalytics(this);
    }

    async request(method, path, body = null) {
        const headers = {
            'Content-Type': 'application/json',
            'X-API-Key': this.apiKey
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const options = {
            method,
            headers
        };

        if (body && method !== 'GET') {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${this.baseURL}${path}`, options);
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || `HTTP ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            throw new Error(`Fyrric API Error: ${error.message}`);
        }
    }
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Fyrric;
    module.exports.default = Fyrric;
}

if (typeof window !== 'undefined') {
    window.Fyrric = Fyrric;
}
