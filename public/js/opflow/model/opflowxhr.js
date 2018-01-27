define(['jquery'], function($) {

    var apiBaseUrl = 'https://opflowservice.azurewebsites.net';

    var authenticationErrorHandler = function(data) {
        // TODO; Create authentication error handler
    };

    var ajaxParams = {

    };

    // Public API
    return {

        /**
         * Perform an AJAX get request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        get: function(apiEndpoint, params, successCallback) {
            $.ajax({
                type: 'GET',
                url: apiBaseUrl + apiEndpoint,
                data: params,
                dataType: 'json',
                headers: {
                    "Authentication": "Bearer " + localStorage.access_token
                },
                error: authenticationErrorHandler(data),
                success: successCallback(data)
            });
        },

        post: function(apiEndpoint, params, data, successCallback) {

        },

        put: function(apiEndpoint, params, data, successCallback) {

        },

        delete: function(apiEndpoint, params, data, successCallback) {

        }
    };
});