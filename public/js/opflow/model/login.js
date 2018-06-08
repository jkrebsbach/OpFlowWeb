define(['jquery'], function ($) {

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
            loginUser: function (username, password, successCallback) {
                $.ajax({
                        type: 'POST',
                        url: apiBaseUrl + '/Token',
                        data: {
                            grant_type: 'password',
                            username: username,
                            password: password
                        },
                        dataType: 'json'
                    })

                    /**
                     * Stores the authentication token in local storage.
                     */
                    .success(function (data) {
                        // Save the access token in local storage
                        localStorage.access_token = data.access_token;

                        // Redirect to default page
                        window.location = '/home.html';
                    })

                    /**
                     * Alerts the user that the login was unsuccessful.
                     */
                    .error(function (data) {
                        alert('Please enter a valid username and password.');
                    });
            }

        };
    });