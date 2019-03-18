define(['jquery', 'deployment'], function($, deployment) {

    var apiBaseUrl = OpFlow.ApiBaseUrl;

    var errorHandler = function (data) {
        if (data.status === 0) {
            // interrupted xhr
            return;
        }
        if (data.status === 401) {
            // token authentication issues
            localStorage.access_token = null;
            return;
        }

        alert('An error occurred.');
    };

    /**
     * API communication methods
     * @type {Object}
     * @private
     */
    var _methods = {

        /**
         * Perform an AJAX get request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        get: function(apiEndpoint, params, successCallback, theErrorHandler) {
            $.ajax({
                type: 'GET',
                url: apiBaseUrl + apiEndpoint,
                data: params,
                dataType: 'json',
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: theErrorHandler
            });
        },

        getFile: function (apiEndpoint, params, successCallback, theErrorHandler) {
            $.ajax({
                type: 'GET',
                url: apiBaseUrl + apiEndpoint,
                data: params,
                cache: false,
                xhr: function(){
                    var xhr = new XMLHttpRequest();
                    xhr.responseType = 'blob';
                    return xhr;
                },
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: theErrorHandler
            });
        },

        putFileRequest: function (apiEndpoint, params, successCallback, theErrorHandler) {
            $.ajax({
                type: 'PUT',
                url: apiBaseUrl + apiEndpoint,
                data: params,
                //mimeType: 'text/plain; charset=x-user-defined',
                cache: false,
                xhr: function(){
                    var xhr = new XMLHttpRequest();
                    xhr.responseType = 'blob';
                    return xhr;
                },
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: theErrorHandler
            });
        },

        post: function(apiEndpoint, params, successCallback, theErrorHandler) {
            $.ajax({
                type: 'POST',
                url: apiBaseUrl + apiEndpoint,
                data: JSON.stringify(params),
                contentType: 'application/json',
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: theErrorHandler
            });
        },

        putFile: function (apiEndpoint, file, successCallback, theErrorHandler) {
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
                error: theErrorHandler
            });
        },

        put: function(apiEndpoint, params, successCallback, theErrorHandler) {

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
                    theErrorHandler(data);
                }
            });
        },

        delete: function(apiEndpoint, params, successCallback, theErrorHandler) {
            $.ajax({
                type: 'DELETE',
                url: apiBaseUrl + apiEndpoint,
                data: JSON.stringify(params),
                contentType: 'application/json',
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success: successCallback,
                error: theErrorHandler
            });
        }
    };

    // Public API
    return {

        /**
         * Execute an API method with a custom error callback.
         * @param methodName
         * @param apiEndpoint
         * @param params
         * @param successCallback
         * @param errorCallback
         */
        withErrorHandler: function(methodName, apiEndpoint, params, successCallback, errorCallback) {
            var method = _methods[methodName];
            method(apiEndpoint, params, successCallback, errorCallback);
        },

        /**
         * Perform an AJAX get request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        get: function(apiEndpoint, params, successCallback) {
            _methods.get(apiEndpoint, params, successCallback, errorHandler);
        },

        getFile: function (apiEndpoint, params, successCallback) {
            _methods.getFile(apiEndpoint, params, successCallback, errorHandler);
        },

        /**
         * Perform an AJAX get request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        putFileRequest: function (apiEndpoint, params, successCallback) {
            _methods.putFileRequest(apiEndpoint, params, successCallback, errorHandler);
        },

        /**
         * Perform an AJAX post request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        post: function(apiEndpoint, params, successCallback) {
            _methods.post(apiEndpoint, params, successCallback, errorHandler);
        },

        /**
         * Perform an AJAX post request and call the successCallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        putFile: function (apiEndpoint, file, successCallback) {
            _methods.putFile(apiEndpoint, file, successCallback, errorHandler);
        },


        /**
         * Perform an AJAX put request and call the successcallback on success.
         * @param apiEndpoint
         * @param params
         * @param successCallback
         */
        put: function(apiEndpoint, params, successCallback) {
            _methods.put(apiEndpoint, params, successCallback, errorHandler);
        },

        delete: function(apiEndpoint, params, successCallback) {
            _methods.delete(apiEndpoint, params, successCallback, errorHandler);
        }
    };
});