define(['jquery',
    'signalr_core',
    'signalr_hubs'
], function ($, signalr_core, signalr_hubs) {

    var apiBaseUrl = OpFlow.ApiBaseUrl;
    var appHub = null;

    var errorHandler = function () {
        var error = $.connection.hub.lastError;
        if (error) {
            alert('An error occurred - ' + error.message);
        } else {
            alert('An error occurred.');
        }

    };

    var init = function() {
        appHub = $.connection.appHub;

        $.connection.hub.url = apiBaseUrl + '/signalr';
        $.connection.hub.qs = { 'access_token': localStorage.access_token };
        //$.connection.hub.url = 'https://localhost:44338/signalr';
        //$.connection.hub.qs = {
        //    'access_token':
        //        'XiuWo9QJIhMbqZMxETTPioJwQh7pMXst9r2je9712mdZBn81PNBcMRsq7YFv6Hmmi4ruvZk7SQiBsqpq6jpztR7P-IczU2Y5ToSOnBw3_aQWbEKmQi6OLMTb2yCzG96_qlcBbULjJKhGwVWQc_OrTfPQKhLvAh0zufs0gBGjQBVWXBps63TB8oNRPr0VvVPoqCOl67T7K3YjsOLuPn6X-JiDug0yH2fYZwM5CA5cGf7b-VLvIL2Mqe6vbq9WWr6ZZGYwLVlQ2q7e8r4GS1_QrK2DFBb2A6aYFm1ATzJuxAnE2JZBDut69EOZNaswwY78__U0WJGPdnjx2m8Qsacltdd1VfKsew87ICPVracD8lsenBw-DfsdI1zgFCYOPevnXIJIoyICd-oQKFdLFFH82sH1ditfjjkJKFBtDS6szz7ezctpm8cba2qbEt3hlgwXx07fkVNg-wyPG2eKy-Bmx2nbmbX6657QXIUctgnhZe6sKwC1123IU_oveph8IEOq'
        //};

        appHub.client.connected = function (id, date) {
            $("#results").append("connected: " + id + " : " + date + "</br>");
        };

        appHub.client.disconnected = function (id, date) {
            $("#results").append("connected: " + id + " : " + date + "</br>");
            errorHandler();
        };

        $.connection.hub.start({ withCredentials: false }).done(function () {
            // TODO: do some validation, raise some events
        });
    };

    // Initialize socket communication
    init();

    /**
     * API communication methods
     * @type {Object}
     * @private
     */
    var _methods = {

    };

    // Public API
    return {

        /**
         * Access the WebSocket channel
         * @param checkState - throw error when socket not connected
         */
        getSocketChannel: function (checkState) {
            if (checkState && appHub.connection.state !== $.signalR.connectionState.connected) {
                alert('Unable to connect to OpFlow server');
                return null;
            } else {
                return appHub;
            }
        }
    };
});