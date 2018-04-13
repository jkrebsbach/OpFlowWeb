/**
 * /index.html page.
 */
define(['jquery'], function($) {

    /**
     * @type jQuery
     */
    var $loginEmail = $('#login-email');

    /**
     * @type jQuery
     */
    var $loginPassword = $('#login-password');

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        /**
         * Register event handlers
         */

        // Login button pr4essed
        $('#login-button').on('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            login($loginEmail.val(), $loginPassword.val());
        });

        // Enter key pressed
        $(document).keypress(function(e) {
            if (e.which == 13) {
                login($loginEmail.val(), $loginPassword.val());
            }
        });
    };

    /**
     * Logs the user in and redirects to the default log in page.
     * @param username
     * @param password
     */
    var login = function(username, password) {

        $.ajax({
            type: 'POST',
            url: 'https://opflowservice.azurewebsites.net/Token',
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
            .success(function(data) {
                // Save the access token in local storage
                localStorage.access_token = data.access_token;

                // Redirect to default page
                window.location = '/home.html';
            })

        /**
         * Alerts the user that the login was unsuccessful.
         */
            .error(function(data) {
                alert('Please enter a valid username and password.');
            });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});