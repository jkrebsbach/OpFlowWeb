/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars',
    'opflow/model/analytics',
    'text!opflow/view/analytics/app-content-header.html',
    'text!opflow/view/analytics/tray-rationalization-template.html'
], function(
    $,
    hbr,
    analytics,
    headerTemplate,
    trayRationalizationTemplate
) {

    var compiledTrayRationalization = hbr.compile(trayRationalizationTemplate);
    
    var init = function() {
        clearObjects();

        var $contentAppHeading = $('#content-app-heading');

        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        $contentAppHeading.html(compiledHeaderTemplate);

        $contentAppHeading.on('change', '#analytic_selector', function(e) {
            var selectedTable = $(this).val();
            clearObjects();

            if (selectedTable == 1) {
                $("#admin_page_selector").show();
            }
        });

        $contentAppHeading.on('change', '#admin_selector', function (e) {
            clearObjects();
            $("#admin_page_selector").show();

            var selectedTable = $(this).val();
            $(".admin_analytics[data-section=" + selectedTable + "]").show();

            if (selectedTable == 6) {
                analytics.getTrayRationalization(function(data) {
                    $('.tray-rationalization').html(compiledTrayRationalization(data));
                });
            }
        });

    };

    /**
     * Hide all selectors.
     * @constructor
     * @return void
     */
    function clearObjects()
    {
        $('#surgery_page_selector').hide();
        $('#special_page_selector').hide();
        $('#admin_page_selector').hide();
        $('.admin_analytics').hide();
    }

    init();

    // Public API
    return {};

});