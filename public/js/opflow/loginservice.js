var OpFlow = OpFlow || {};

/**
 * OpFlow Log In Service
 * @type {Object}
 */
OpFlow.LoginService = {

    /**
     * Retrieves an authentication token based on test credentials
     */
    login: function() {
        // TODO: return void.  This method is used for testing only.

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/Token',
            data: {
                grant_type: 'password',
                username: 'info@opflowtech.com',
                password: 'OpFlow1!'
            },
            dataType: 'json'
        })
        /**
         * Stores the authentication token in local storage.
         */
        .success(function(data) {
            console.log('Logged in successfully.');
            localStorage.access_token = data.access_token;
        })
        /**
         * Alerts the user that the login was unsuccessful.
         */
        .error(function(data) {
            alert('Login failed.  View console to see error details.');
            console.log(data);
        });
    }
};