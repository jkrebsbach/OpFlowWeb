/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/analytics/app-content-header.html'
], function(
    $,
    hbr,
    headerTemplate
    ) {
    
    var init = function() {

        var $contentAppHeading = $('#content-app-heading');

        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        $contentAppHeading.html(compiledHeaderTemplate);

        $contentAppHeading.on('change', '#analytic_selector', function(e) {
            var selectedTable = $(this).val();
            if (selectedTable == 0) {
                clearObjects();
            } else if (selectedTable == 1) {
                clearObjects();
                $("#admin_page_selector").removeClass('hidden').show();
            }
        });

        $contentAppHeading.on('change', '#admin_selector', function(e) {
            var selectedTable = $(this).val();
            if (selectedTable == 0) {
                clearObjects();
                $("#admin_page_selector").removeClass('hidden').show();
            } else if (selectedTable == 1) {
                clearObjects();
                $("admin_analytics_1").removeClass('hidden').show();
                $("admin_page_selector").removeClass('hidden').show();
            } else if (selectedTable == 2) {
                clearObjects();
                $("#admin_analytics_2").removeClass('hidden').show();
                $("#admin_page_selector").removeClass('hidden').show();
            } else if (selectedTable == 3) {
                clearObjects();
                $("#admin_analytics_3").removeClass('hidden').show();
                $("#admin_page_selector").removeClass('hidden').show();
            }  else if (selectedTable == 4) {
                clearObjects();
                $("#admin_analytics_4").removeClass('hidden').show();
                $("#admin_page_selector").removeClass('hidden').show();
            } else if (selectedTable  == 5) {
                clearObjects();
                $("#admin_analytics_5").removeClass('hidden').show();
                $("#admin_page_selector").removeClass('hidden'.show());
            }
        });

        $contentAppHeading.on('change', '.surgery_page_selector',function(e) {
            /*var table_selected = document.getElementById("surgery_selector").value;
            if (table_selected == 0) {
                ClearObjects();
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 1) {
                ClearObjects();
                document.getElementById("surgery_analytics_1").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 2) {
                ClearObjects();
                document.getElementById("surgery_analytics_2").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 3) {
                ClearObjects();
                document.getElementById("surgery_analytics_3").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            }  else if (table_selected == 4) {
                ClearObjects();
                document.getElementById("surgery_analytics_4").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 5) {
                ClearObjects();
                document.getElementById("surgery_analytics_5").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            }*/
        });

        $contentAppHeading.on('click','.special_page_selector',function(e) {
            /*var table_selected = document.getElementById("special_selector").value;
            if (table_selected == 0) {
                ClearObjects();
                document.getElementById("special_page_selector").style.display = "block";
            } else if (table_selected == 1) {
                ClearObjects();
                document.getElementById("special_analytics_1").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            } else if (table_selected == 2) {
                ClearObjects();
                document.getElementById("special_analytics_2").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            } else if (table_selected == 3) {
                ClearObjects();
                document.getElementById("special_analytics_3").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            }  else if (table_selected == 4) {
                ClearObjects();
                document.getElementById("special_analytics_4").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            }*/
        });

    };

    /**
     * Hide all selectors.
     * @constructor
     * @return void
     */
    function clearObjects()
    {
        $('#surgery_page_selector').addClass('hidden');
        $('#special_page_selector').addClass('hidden');
        $('#admin_page_selector').addClass('hidden');
        $('#admin_analytics_1').addClass('hidden');
        $('#admin_analytics_2').addClass('hidden');
        $('#admin_analytics_3').addClass('hidden');
        $('#admin_analytics_4').addClass('hidden');
        $('#admin_analytics_5').addClass('hidden');
    }

    init();

    // Public API
    return {};

});