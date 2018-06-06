/**
 * /index.html page.
 */
define(['jquery','opflow/model/login'], function ($, login) {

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
            login.loginUser($loginEmail.val(), $loginPassword.val(), loginSuccess);
        });

        // Enter key pressed
        $(document).keypress(function(e) {
            if (e.which == 13) {
                login($loginEmail.val(), $loginPassword.val());
            }
        });
    };

    /**
    * Stores the authentication token in local storage.
    */
    var loginSuccess = function(data) {
        // Save the access token in local storage
        localStorage.access_token = data.access_token;

        // Redirect to default page
        window.location = '/home.html';
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});