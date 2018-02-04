define(['jquery'], function($) {

    var apiBaseUrl = 'https://opflowservice.azurewebsites.net';

    var authenticationErrorHandler = function(data) {
        console.log('authentication error');
        console.log(data);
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
                success: function(data) { console.log('success'); console.log(data.responseJSON) },
                error: function(data) { console.log('error'); console.log(data.responseJSON) }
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