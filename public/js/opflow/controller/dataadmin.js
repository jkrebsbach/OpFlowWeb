/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'datepicker',
        'opflow/model/administration',
        'text!opflow/view/roomadmin/app-content-header.html', 
        'text!opflow/view/roomadmin/list.html' ], 
    function($, hbr, moment, datepicker, administration, template, listTemplate) {

    var init = function () {

        $(".main-content-row").on("click", '#patient-anonymize-btn', function() {
            $('#patient-anonymize-btn').attr('disabled', true);

            administration.cleanupPatients(function(data) {
                $('#patient-anonymize-btn').attr('disabled', false);
 
                alert('Success');
            });
        });

        refreshPage();
    };

    var refreshPage = function() {


    };

       

    // Initialize the page.
    init();

    // Public API
    return {};
});