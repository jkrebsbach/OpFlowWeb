define(['jquery', 'deployment'], function ($, deployment) {

        var apiBaseUrl = OpFlow.ApiBaseUrl;

        // Private members
        function login() {
            return {
                
            };
        }

        // Public API
        return {

            /**
             * Returns an array of all items required for the card list header
             * @param successCallback
             */
            loginUser: function (username, password, successCallback, failureCallback) {
                $.ajax({
                    type: 'POST',
                    url: apiBaseUrl + '/Token',
                    data: {
                        grant_type: 'password',
                        username: username,
                        password: password
                    },
                    dataType: 'json',
                    success: successCallback,
                    error: failureCallback
                });
            }

        };
    });