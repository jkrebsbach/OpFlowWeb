define(['jquery'], function($) {

    var apiBaseUrl = OpFlow.ApiBaseUrl;

    var authenticationErrorHandler = function(data) {
        alert('An error occurred.');
        // TODO: Redirect to login page.
//        window.location = '/';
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
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: authenticationErrorHandler
            });
        },

        /**
         * Perform an AJAX post request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        post: function(apiEndpoint, params, successCallback) {
            $.ajax({
                type: 'POST',
                url: apiBaseUrl + apiEndpoint,
                data: JSON.stringify(params),
                contentType: 'application/json',
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: authenticationErrorHandler
            });
        },

        /**
         * Perform an AJAX post request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        putFile: function (apiEndpoint, file, successCallback) {
            $.ajax({
                type: 'PUT',
                processData: false,
                contentType: false,
                url: apiBaseUrl + apiEndpoint,
                data: file,
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: authenticationErrorHandler
            });
        },


        /**
         * Perform an AJAX put request and call the successcallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        put: function(apiEndpoint, params, successCallback) {

            console.log('opflowxhr::put');
            console.log(params);

            var xhr = $.ajax({
                type: 'PUT',
                url: apiBaseUrl + apiEndpoint,
                data: params,
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                }
            });

            xhr.complete(function(data) {
                if (data.status == 200 || data.status == 204) {
                    successCallback(data);
                } else {
                    authenticationErrorHandler(data);
                }
            });
        },

        delete: function(apiEndpoint, params, successCallback) {
            $.ajax({
                type: 'DELETE',
                url: apiBaseUrl + apiEndpoint,
                data: JSON.stringify(params),
                contentType: 'application/json',
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: authenticationErrorHandler
            });
        }
    };
});