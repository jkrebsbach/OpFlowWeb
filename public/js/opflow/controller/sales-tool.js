/**
 * /bundleadmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/bundles', 
    'text!opflow/view/bundleadmin/app-content-header.html',
    'text!opflow/view/bundleadmin/list.html'],
    function ($, hbr, moment, lodash, datepicker, select2, bundle, template, listTemplate) {

        /**
         * Initialize the page.
         * @return void
         */
        var init = function() {

            $('.main-content-row').on("click", '#generate-value-btn', function(e) {
                generateValue();
            });
            $('.main-content-row').on("change", '#subscription-scale', function(e) {
                generateValue();
            });

            refreshPage();
        };

        var generateValue = function() {
            var numCases = $('#case-count').val();
            var duration = $('#duration').val();
            var maintenance = $('#maintenance').val();
            var coverage = $('#coverage').val();

            var internalRate = $('#internal-rate').val();
            var externalRate = $('#external-rate').val();

            $('#savings-1').text('$ABC');
            $('#savings-2').text('$ABC');
            $('#savings-3').text('$ABC');
        };

        var refreshPage = function() {
            generateValue();
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });