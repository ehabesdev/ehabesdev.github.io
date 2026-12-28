// The levels, as maps that can be read and changed here.
//
// A room is made of sections that stand next to each other. A screen has 15 lines, but empty sky at
// the top is left out. The last line shows how wide a section is: holes are drawn there with dots.
//
// Tiles
//   #   earth, rock or the walls of the castle        =   a block that nothing can break
//   -   a board       ^   a treetop, with its trunk   (both can be passed from below)
//   > <   a belt that carries to the right or left    ~   water or lava
//   o   a stamp
//   X   a crate: only a tall hero can break it        %   a crate with eight stamps
//   $   a crate with an espresso
//   ?   a parcel with a stamp                         !   a parcel with an apple or airmail
//   :   a hidden parcel with a stamp                  +   a hidden parcel with a beret, one more life
//   []  the mouth of a tube, {} below it. A number instead of [ connects tubes, see "tubes".
//
// Things
//   @ start     C mailbox     B balloon     D the end of the journey
//   b bug       s snail       m moth        t thumbtack     i thistle in the tube below
//   j ember     O Q chain that turns to the right or left
//   K the big bug     P the giant stamp     L its lever
//   H V gondola that swings sideways or up and down     w loose plank
//
// Pictures
//   f flowers   y bush   S sign   l lamp   c crystal   W window   T torch   F flag

export const LEVELS = [
  {
    name: "Meadow Lane",
    time: 180,
    tubes: { 1: 2, 3: 4 },
    rooms: {
      lane: {
        theme: "meadow",
        map: [
          // Jump up the hill, land on a bug, and open the first parcels.
          `
                      oo
                     o  o
                                           ?!?
                     ####
                   ########
  @   S  f  y   ############   f   y    b      f
################################################
################################################
`,
          // Boards can be passed from below. The snail likes to be kicked towards the bugs.
          `
                      o o o

                     -------

      X%X
                 ---         ---          oo
                                         ####
 f   y    s    f     b    b     y    f  ######
################################################
################################################
`,
          // The first water, and the tube to the cellar.
          `
              oooo
             o    o
            o      o                X?X       :

                        1]
                        {}               ##
 y  b  f       ##       {}   y  b   b   ####   y
############~~~##~~~############################
############~~~##~~~############################
`,
          // Across the water. One of the crates above the middle board holds more than one stamp.
          `
                 ooo

               XX%XX
                                   ?X!X?

           --  -----  --
     #
 f  ###                       b   b    s     f
##########~~~~~~~~~~~~~~~#######################
##########~~~~~~~~~~~~~~~#######################
`,
          // The mailbox is half way. Behind the hill flies the first moth.
          `
                        ooooo

                       -------
                                          m
                +                              m
             oo      --       --
            ####
   C  f    ######  y   b  s  b     f     y    f
################################################
################################################
`,
          // The tube from the cellar ends here. A scaffold leads up to the balloon.
          `
                                       ooo

                                     -------
             ?!?
                                -----
  4]
  {}                       ----
y {}  f   s    b  b   y  S              f   B  f
################################################
################################################
`,
        ],
      },
      cellar: {
        theme: "cellar",
        map: [
          `
################
##{}############
##2]############


   o o o o o o
   -----------

 o o o o o o
 -----------

  o o o o o  3]
             {}
################
################
`,
        ],
      },
    },
  },

  {
    name: "Under the Post Office",
    time: 200,
    tubes: { 1: 2, 3: 4, 5: 6 },
    rooms: {
      caves: {
        theme: "cave",
        map: [
          // A soft landing.
          `
################################################
##{}############################################
  []           ######                  ####
                 ##                     ##

  @
                                   o o o

                                  -------
          ?X?X
                       ###
                       ###        c
 c   l        b     b  ###    l     s      l
################################################
################################################
`,
          // Belts carry letters, and couriers. Nobody can jump on a thumbtack.
          `
################################################
################################################
####                         #######
 ##                            ###


            o     o   o     o
                 o     o
                                    X!X



   l        c              c    l      t      l
#######>>>>>>>>>....>>>>>>>>####################
################....############################
`,
          // Shelves. The espresso is made for the crowd behind it.
          `
################################################
################################################


          o o o o o

          XXXX%XXXX
                             $
                                      =======

      =====         =====                 o

 c l          s       l          b b  t  b  b  l
################################################
################################################
`,
          // Two gondolas lead up to a ledge.
          `
################################################
################################################
             ####                 ##############
              ##
                           o o o
                 o
                      o
                        ########################
                        ########################
                        ########################
                        ########################
             V     V    ########################
   l    S  c            ########################
############............########################
############............########################
`,
          // Thistles hide when somebody stands beside their tube. One tube leads to the vault.
          `
################################################
################################################
############################        ############
 ##                 ##
                                            o
            i         i
            []        []       1]
   C     b  {}    s   {}   t   {}    l        o
######################################
######################################         o
######################################
######################################
######################################     c l
################################################
################################################
`,
          // Down again. A tall courier finds a short cut through the crates.
          `
################################################
################################################
          XXXX
          XXXX                   ####
          XXXX                    ##
          XX%X
          XXXX

                       oooooo

  4]                  =======
  {}
  {}   b     b   l            t     t     l   c
##############################<<<<<<<<<<########
################################################
`,
          // The way out.
          `
################################################
################################################
                                    ############
                                    ############
                                    ############
               o o o                ############
                                    ############
              XX%XXX!               ############
                                    ############
                                    ############
        i               i           ############
        []              []     5]   ############
    l   {}    b   s     {}  l  {}  c############
################################################
################################################
`,
        ],
      },
      vault: {
        theme: "cellar",
        map: [
          `
################
##{}############
##2]############

     o o o o
     XX%XX$X

 o  o  o  o
----------
             o o
        --------
 o o o o     3]
             {}
################
################
`,
        ],
      },
      evening: {
        theme: "evening",
        map: [
          `
                         ooo

             ?X?       ------

  6]
  {}               ---
f {}  y    b    f       y      f  B  y
########################################
########################################
`,
        ],
      },
    },
  },

  {
    name: "Treetop Line",
    time: 180,
    tubes: {},
    rooms: {
      trees: {
        theme: "sunset",
        map: [
          // From tree to tree.
          `
                               ooo
                    ?!?
                              ^^^^^

                      b                    s
               ^^^^^^^^^^^^           ^^^^^^^^^^
  @   S  f y
#############
#############...................................
`,
          // Gondolas swing between the trees.
          `
             ooo
                                 ooo

                      ^^^^^
              H                   H
                          m                    b
^^^^^^^                                   ^^^^^^


................................................
`,
          // These planks do not hold for long.
          `
           o  o  o  o
                                     m
                                   ooo

         wwwwwwwwwwwwww
                          b   s             C
^^^^^^^^               ^^^^^^^^^^        ^^^^^^^


................................................
`,
          // Up into the crowns.
          `
                   ooooo

                       s
                ^^^^^^^^^^      oo
                                       m
           V                   ^^^^       b
     V                               ^^^^^^^^^^

^^^


................................................
`,
          // Everything at once, and then the balloon.
          `
                                         ooo
            o  o
                                       ^^^^^^^
                          +
          wwwwwwwww               V
  H
                         b   s
                     ^^^^^^^^^^^
                                               B
                                             ^^^^^^^^
.....................................................
`,
        ],
      },
    },
  },

  {
    name: "Castle Dreary",
    time: 200,
    tubes: {},
    rooms: {
      castle: {
        theme: "castle",
        map: [
          // The gate, and the first lava.
          `
################################################
################################################
########                                ########
########                                ########


          W        W        W        W

     F         F         oo
                                      ?!?


  @       T         T        T    t         T
########################~~~~####################
########################~~~~####################
`,
          // Watch the lanterns before you go.
          `
################################################
################################################
################################################


       W         W        W         W        W



               O                     Q


   T                b   t      T           t
##############~~~~#############~~~~#############
##############~~~~#############~~~~#############
`,
          // Loose planks over embers.
          `
################################################
################################################
########                                ########


    W        W         W        W         W

                 o   o   o

                                        X%X

          wwwwwwwwwwwwwwwwwwww
   T       j       j       j          T       b
########~~~~~~~~~~~~~~~~~~~~~~~~################
########~~~~~~~~~~~~~~~~~~~~~~~~################
`,
          // The mailbox, then belts against you.
          `
################################################
################################################
################################################
################################################

      W       W          W         W        W

                   ?!?

                                  O


   C  T            T   t     t         T    s
########<<<<<<<<<<<<<<<<<<######~~~~############
################################~~~~############
`,
          // The big bug. Behind it is the lever of the giant stamp, and somebody who waits.
          `
################################################################
################################################################
####                                          ##################
                                              ##################
                              P
     W        W        W        W        W          W        W



                     ---      ---
       F                                           F     F     F
                                          L
    T               ==      K            ===   T            D  T
###########~~~~#################################################
###########~~~~#################################################
`,
        ],
      },
    },
  },
];
