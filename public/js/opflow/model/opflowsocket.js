define(['jquery',
    'deployment',
    'signalr_core',
    'signalr_hubs'
], function ($, deployment, signalr_core, signalr_hubs) {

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

        appHub.client.connected = function (id, date) {
            $("#socket_results").append("connected: " + id + " : " + date + "</br>");
        };

        appHub.client.disconnected = function (id, date) {
            $("#socket_results").append("disconnected: " + id + " : " + date + "</br>");
            errorHandler();
        };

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
        },

        startConnection: function() {

            $.connection.hub.start({ withCredentials: false }).done(function () {
                // TODO: do some validation, raise some events
            });
        }
    };
});