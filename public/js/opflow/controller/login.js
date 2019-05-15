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
        var authToken = window.getParameterByName('authToken');
        if (authToken != null && authToken != '') {
            var context = {
                access_token: authToken
            };
            loginSuccess(context);
            return;
        }

        $('#saml-login-form').attr('action', OpFlow.ApiBaseUrl + '/saml/idplogin');

        // Login button pr4essed
        $('#login-button').on('click', function(e) {
            e.preventDefault();
            e.stopPropagation();

            $('#please-wait-modal').modal('show');

            login.loginUser($loginEmail.val(), $loginPassword.val(), loginSuccess, loginFailure);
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
        localStorage.current_user = null;
        localStorage.access_token = data.access_token;

        $.ajax({
            type: 'GET',
            url: OpFlow.ApiBaseUrl + '/api/User/AuthorizedUser',
            dataType: 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success: function(data) {
                localStorage.current_user = JSON.stringify(data);
                OpFlow.AuthorizedUser = data;

                // Redirect to default page
                window.location = '/home.html';
            },
            error: function(data) {
                if (data.status === 401) {
                    localStorage.access_token = null;
                    localStorage.current_user = null;

                    window.location = loginPage;
                }
            }
        });
    };

    /**
    * Alert user login was unsuccessful
    */
    var loginFailure = function (data) {
        $('#please-wait-modal').modal('hide');

        alert('Please enter a valid username and password.');
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});